import os
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import tensorflow as tf
import keras_tuner as kt

from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.models import Model
from tensorflow.keras.layers import Input, Dense, GlobalAveragePooling2D, Dropout
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.callbacks import EarlyStopping
from sklearn.metrics import confusion_matrix
import json

#defining paths and parameters
data_dir = 'dataset'
img_height, img_width = 128, 128
batch_size = 16

train_dir = os.path.join(data_dir, 'train')
val_dir = os.path.join(data_dir, 'val')
test_dir = os.path.join(data_dir, 'test')

os.makedirs("tuner_logs", exist_ok=True)
os.makedirs("models", exist_ok=True)
os.makedirs("results", exist_ok=True)

#creating data generators with augmentation for training and rescaling for validation/test
train_datagen = ImageDataGenerator(
    rescale=1./255,
    rotation_range=15,
    width_shift_range=0.1,
    height_shift_range=0.1,
    zoom_range=0.1,
    horizontal_flip=True
)
val_test_datagen = ImageDataGenerator(rescale=1./255)

train_generator = train_datagen.flow_from_directory(
    train_dir,
    target_size=(img_height, img_width),
    class_mode='categorical',
    batch_size=batch_size,
    shuffle=True
)
validation_generator = val_test_datagen.flow_from_directory(
    val_dir,
    target_size=(img_height, img_width),
    class_mode='categorical',
    batch_size=batch_size,
    shuffle=False
)
test_generator = val_test_datagen.flow_from_directory(
    test_dir,
    target_size=(img_height, img_width),
    class_mode='categorical',
    batch_size=batch_size,
    shuffle=False
)

class_names = list(train_generator.class_indices.keys())

#building the model with hyperparameters for tuning
def build_model(hp):
    base_model = MobileNetV2(
        input_shape=(img_height, img_width, 3),
        include_top=False,
        weights='imagenet'
    )
    base_model.trainable = hp.Boolean("unfreeze_base", default=False)

    inputs = Input(shape=(img_height, img_width, 3))
    x = base_model(inputs, training=False)
    x = GlobalAveragePooling2D()(x)
    x = Dense(
        units=hp.Choice("dense_units", [64, 128, 256]),
        activation='relu'
    )(x)
    x = Dropout(
        hp.Float("dropout", 0.3, 0.6, step=0.1)
    )(x)
    outputs = Dense(len(class_names), activation='softmax')(x)

    model = Model(inputs, outputs)
    model.compile(
        optimizer=Adam(
            learning_rate=hp.Choice("learning_rate", [1e-4, 5e-4, 1e-3])
        ),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    return model

#tuner for hyperparameter tuning
tuner = kt.Hyperband(
    build_model,
    objective='val_accuracy',
    max_epochs=15,
    factor=3,
    directory="tuner_logs",
    project_name="MobileNetV2_Tuning"
)

early_stop = EarlyStopping(monitor='val_loss', patience=3, restore_best_weights=True)

tuner.search(
    train_generator,
    validation_data=validation_generator,
    callbacks=[early_stop]
)

tuner.results_summary()

#getting the best model from the tuner
best_model = tuner.get_best_models(num_models=1)[0]

#fine-tuning the best model by unfreezing some of the base model layers
base_model = best_model.layers[1]
base_model.trainable = True
for layer in base_model.layers[:-20]:  #freezing all but the last 20 layers
    layer.trainable = False

best_model.compile(
    optimizer=Adam(1e-5),
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

history_fine = best_model.fit(
    train_generator,
    validation_data=validation_generator,
    epochs=5,
    callbacks=[early_stop]
)

#saving the best model
best_model.save("models/MobileNetV2_best_model.h5")

#evaluating the best model on the test set and generating confusion matrix and sample predictions
loss, accuracy = best_model.evaluate(test_generator)
print(f"Test Accuracy: {accuracy*100:.2f}%")

y_true = test_generator.classes
y_pred_prob = best_model.predict(test_generator)
y_pred = np.argmax(y_pred_prob, axis=1)

#confusion matrix
cm = confusion_matrix(y_true, y_pred)
plt.figure(figsize=(8,6))
sns.heatmap(cm, annot=True, fmt='d',
            xticklabels=class_names,
            yticklabels=class_names,
            cmap='Blues')
plt.title("Confusion Matrix")
plt.xlabel("Predicted")
plt.ylabel("True")
plt.tight_layout()
plt.savefig("results/confusion_matrix.png")
plt.close()

#sample predictions
x_batch, _ = next(test_generator)
x_sample = x_batch[:10]
y_sample_prob = best_model.predict(x_sample)
y_sample_pred = np.argmax(y_sample_prob, axis=1)

fig, axes = plt.subplots(1,10, figsize=(20,4))
for i in range(10):
    axes[i].imshow(x_sample[i])
    axes[i].set_title(class_names[y_sample_pred[i]])
    axes[i].axis('off')
plt.tight_layout()
plt.savefig("results/sample_predictions.png")
plt.show()