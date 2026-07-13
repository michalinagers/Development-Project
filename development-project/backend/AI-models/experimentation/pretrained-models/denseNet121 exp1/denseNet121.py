
from tensorflow.keras.applications import DenseNet121
from tensorflow.keras.applications.densenet import preprocess_input
from tensorflow.keras.models import Model
from tensorflow.keras.layers import Input, Dense, GlobalAveragePooling2D, Dropout, BatchNormalization
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.callbacks import EarlyStopping, ReduceLROnPlateau
from sklearn.utils.class_weight import compute_class_weight
from sklearn.metrics import confusion_matrix, classification_report
import matplotlib.pyplot as plt
import seaborn as sns
import pandas as pd
import numpy as np
import os


#define paths and parameters
data_dir = "dataset"
img_height, img_width = 224, 224

train_dir = os.path.join(data_dir, "train")
val_dir = os.path.join(data_dir, "val")
test_dir = os.path.join(data_dir, "test")

os.makedirs("models", exist_ok=True)

#data generators with augmentation for training and only rescaling for validation/test
train_datagen = ImageDataGenerator(
    preprocessing_function=preprocess_input,
    rotation_range=30,
    width_shift_range=0.2,
    height_shift_range=0.2,
    shear_range=0.2,
    zoom_range=0.3,
    horizontal_flip=True
)

validation_datagen = ImageDataGenerator(
    preprocessing_function=preprocess_input
)

test_datagen = ImageDataGenerator(
    preprocessing_function=preprocess_input
)

train_generator = train_datagen.flow_from_directory(
    train_dir,
    target_size=(img_height, img_width),
    class_mode="binary",
    shuffle=True
)

validation_generator = validation_datagen.flow_from_directory(
    val_dir,
    target_size=(img_height, img_width),
    class_mode="binary",
    shuffle=False
)

test_generator = test_datagen.flow_from_directory(
    test_dir,
    target_size=(img_height, img_width),
    class_mode="binary",
    shuffle=False
)

#class names in the order used by the model (important for confusion matrix and classification report) to ensure correct mapping of predicted labels to class names
index_to_class = {v: k for k, v in train_generator.class_indices.items()}
class_names = [index_to_class[i] for i in range(len(index_to_class))]
print("Class order used by the model:", class_names)

#compute class weights to handle class imbalance in the training data, which can help improve model performance on minority classes
class_weights = compute_class_weight(
    class_weight="balanced",
    classes=np.unique(train_generator.classes),
    y=train_generator.classes
)

class_weights = dict(enumerate(class_weights))

#model architecture using DenseNet121 as the base model with pretrained ImageNet weights, followed by custom classification layers. The base model is initially frozen to train only the new layers, and then unfrozen for fine-tuning.
base_model = DenseNet121(
    input_shape=(img_height, img_width, 3),
    include_top=False,
    weights="imagenet"
)

base_model.trainable = False

inputs = Input(shape=(img_height, img_width, 3))
x = base_model(inputs, training=False)
x = GlobalAveragePooling2D()(x)

x = Dense(512, activation="relu")(x)
x = BatchNormalization()(x)
x = Dropout(0.5)(x)

x = Dense(256, activation="relu")(x)
x = BatchNormalization()(x)
x = Dropout(0.4)(x)

outputs = Dense(1, activation="sigmoid")(x)

model = Model(inputs, outputs)

model.compile(
    optimizer=Adam(1e-4),
    loss="binary_crossentropy",
    metrics=["accuracy"]
)

model.summary()

#callbacks for early stopping to prevent overfitting and reduce learning rate on plateau to improve convergence during training
early_stop = EarlyStopping(
    monitor="val_loss",
    patience=4,
    restore_best_weights=True
)

lr_scheduler = ReduceLROnPlateau(
    monitor="val_loss",
    factor=0.3,
    patience=2,
    min_lr=1e-6
)

#training the model with class weights to handle class imbalance, and using the defined callbacks for better training performance
history = model.fit(
    train_generator,
    epochs=30,
    validation_data=validation_generator,
    callbacks=[early_stop, lr_scheduler],
    class_weight=class_weights
)

#fine-tuning the model by unfreezing the last 30 layers of the base model to allow for more specific feature learning while keeping the earlier layers frozen to retain general features learned from ImageNet pretraining
base_model.trainable = True

for layer in base_model.layers[:-30]:
    layer.trainable = False

model.compile(
    optimizer=Adam(1e-5),
    loss="binary_crossentropy",
    metrics=["accuracy"]
)

history_fine = model.fit(
    train_generator,
    validation_data=validation_generator,
    epochs=15,
    callbacks=[early_stop, lr_scheduler],
    class_weight=class_weights
)

#plotting graphs for training and validation loss and accuracy for both phases of training to visualize the model's learning progress and identify any signs of overfitting or underfitting
df1 = pd.DataFrame(history.history)
df1[['loss','val_loss']].plot(title="Phase 1 Loss")
df1[['accuracy','val_accuracy']].plot(title="Phase 1 Accuracy")

df2 = pd.DataFrame(history_fine.history)
df2[['loss','val_loss']].plot(title="Phase 2 Loss")
df2[['accuracy','val_accuracy']].plot(title="Phase 2 Accuracy")

plt.show()

#evaluation 
loss, accuracy = model.evaluate(validation_generator)
print(f"Validation Accuracy: {accuracy*100:.2f}%")

#predictions   
y_true = validation_generator.classes
y_pred_prob = model.predict(validation_generator)
y_pred = (y_pred_prob > 0.5).astype(int).reshape(-1)

#confusion matrix to visualize the performance of the model in terms of true positives, true negatives, false positives, and false negatives, which can help identify specific areas where the model may be making errors
cm = confusion_matrix(y_true, y_pred)

plt.figure(figsize=(6,6))
sns.heatmap(
    cm,
    annot=True,
    fmt="d",
    cmap="Blues",
    xticklabels=class_names,
    yticklabels=class_names
)

plt.xlabel("Predicted")
plt.ylabel("True")
plt.title("Confusion Matrix")
plt.show()

print(classification_report(y_true, y_pred, target_names=class_names))

#saving the model 
model.save("models/DenseNet121_model.h5")
