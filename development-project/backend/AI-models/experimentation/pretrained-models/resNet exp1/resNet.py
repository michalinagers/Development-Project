from tensorflow.keras.models import Model
from tensorflow.keras.layers import Input, Dense, GlobalAveragePooling2D, Dropout
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.callbacks import EarlyStopping
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import confusion_matrix
import pandas as pd
import os
from tensorflow.keras.applications import ResNet50
from tensorflow.keras.applications.resnet50 import preprocess_input
import json
import numpy as np

#define paths and parameters
data_dir = 'dataset' #directory with class subfolders
img_height, img_width = 128, 128
class_names = ['benign', 'malignant']

train_dir = os.path.join(data_dir, 'train')
val_dir = os.path.join(data_dir, 'val')
test_dir = os.path.join(data_dir, 'test')

#first freeze base model layers, then unfreeze later for fine-tuning
weights = "imagenet"
base_model = ResNet50(weights=weights, include_top=False, input_shape=(img_height, img_width, 3))


inputs = Input(shape=(img_height, img_width, 3))
x = base_model(inputs)
x = GlobalAveragePooling2D()(x)
x = Dense(128, activation='relu')(x)
x = Dropout(0.5)(x)
outputs = Dense(len(class_names), activation='softmax')(x)

model = Model(inputs, outputs)
model.compile(optimizer=Adam(0.0005), loss='categorical_crossentropy', metrics=['accuracy'])
model.summary()

#generating training and validation data with augmentation
train_datagen = ImageDataGenerator(
    preprocessing_function=preprocess_input,
    rotation_range=30,
    width_shift_range=0.2,
    height_shift_range=0.2,
    shear_range=0.2,
    zoom_range=0.3,
    horizontal_flip=True
)

train_generator = train_datagen.flow_from_directory(
    train_dir,
    target_size=(img_height, img_width),
    class_mode='categorical',
    shuffle=True,
)

validation_generator = train_datagen.flow_from_directory(
    val_dir,
    target_size=(img_height, img_width),
    class_mode='categorical',
    shuffle=False,
)

#mapping indices to class names
index_to_class = {v: k for k, v in train_generator.class_indices.items()}
class_names = [index_to_class[i] for i in range(len(index_to_class))]
print("Class order used by the model:", class_names)

early_stop = EarlyStopping(monitor='val_loss', patience=3, restore_best_weights=True)

#this technique is called transfer learning, where we leverage the feature extraction capabilities of a pre-trained model (ResNet50) and fine-tune it for our specific task. 
#by freezing the base model layers first, we allow the new top layers to learn to classify our specific classes without altering the pre-trained weights. 
#after training the top layers, we unfreeze some of the base model layers to for fine-tuning, for improved performance as the model can adjust its learned features to better fit the dataset.

#phase 1, training top layers
history = model.fit(
    train_generator, 
    epochs=50, 
    validation_data=validation_generator, 
    callbacks=[early_stop]
)

#phase 2 fine-tuning some of the base model layers
base_model.trainable = True
for layer in base_model.layers[:100]:
    layer.trainable = False

model.compile(optimizer=Adam(1e-5), loss='categorical_crossentropy', metrics=['accuracy'])

history_fine = model.fit(
    train_generator,
    validation_data=validation_generator,
    epochs=50,
    callbacks=[early_stop]
)

df1 = pd.DataFrame(history.history)
df2 = pd.DataFrame(history_fine.history)

#phases are plotted separately to better visualize the trends in each phase, as the scales can differ significantly between initial training and fine-tuning.
#phase1 1 loss
plt.figure()
df1[['loss', 'val_loss']].plot(title='Phase 1: Loss vs Validation Loss')
plt.savefig("results/ResNet50_LossP1.png")
plt.close()

#phase 1 accuracy
plt.figure()
df1[['accuracy', 'val_accuracy']].plot(title='Phase 1: Accuracy vs Validation Accuracy')
plt.savefig("results/ResNet50_AccuracyP1.png")
plt.close()


#phase 2 loss
plt.figure()
df2[['loss', 'val_loss']].plot(title='Phase 2: Loss vs Validation Loss')
plt.savefig("results/ResNet50_LossP2.png")
plt.close()

#phase 2 accuracy
plt.figure()
df2[['accuracy', 'val_accuracy']].plot(title='Phase 2: Accuracy vs Validation Accuracy')
plt.savefig("results/ResNet50_AccuracyP2.png")
plt.close()


#evaluating on validation set
loss, accuracy = model.evaluate(validation_generator)
print(f"Validation Accuracy: {accuracy * 100:.2f}%")

x_sample, y_sample_true = next(validation_generator)
x_sample = x_sample[:10]

y_proba = model.predict(x_sample)
classes_pred = np.argmax(y_proba, axis=1)

fig, axes = plt.subplots(1,10, figsize=(20,4))
for i in range(10):
    axes[i].imshow(x_sample[i])
    axes[i].set_title(f"Pred: {class_names[classes_pred[i]]}")
    axes[i].axis('off')
plt.tight_layout()
plt.show()

#confusion matrix on validation set
y_true = validation_generator.classes
y_pred_prob = model.predict(validation_generator)
y_pred = np.argmax(y_pred_prob, axis=1)

cm = confusion_matrix(y_true, y_pred)
plt.figure(figsize=(8,6))
sns.heatmap(cm, annot=True, fmt='d',
            xticklabels=class_names,
            yticklabels=class_names,
            cmap='Blues')
plt.xlabel('Predicted')
plt.ylabel('True')
plt.title('Confusion Matrix')
plt.savefig("results/confusionmatrix_ResNet50.png")
plt.show()

#saving the model to the models folder
model.save("models/ResNet50_model.h5")