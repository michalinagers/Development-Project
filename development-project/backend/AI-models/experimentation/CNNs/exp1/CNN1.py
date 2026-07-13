import os
import numpy as np
import tensorflow as tf
from tensorflow import keras
from keras import layers, models, regularizers, Input
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.callbacks import EarlyStopping, ReduceLROnPlateau
from tensorflow.keras.optimizers import Adam
from sklearn.utils import class_weight
from sklearn.metrics import confusion_matrix, classification_report
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

#defining paths and parameters
data_dir = r"development-project\backend\AI-models\dataset"
img_height, img_width = 128, 128
batch_size = 16

train_dir = os.path.join(data_dir, 'train')
val_dir = os.path.join(data_dir, 'val')
test_dir = os.path.join(data_dir, 'test')

seed = 42
np.random.seed(seed)
tf.random.set_seed(seed)

#data preprocessing and augmentation
train_datagen = ImageDataGenerator(
    rotation_range=15,
    width_shift_range=0.1,
    height_shift_range=0.1,
    shear_range=0.1,
    zoom_range=0.2,
    horizontal_flip=True,
    brightness_range=[0.7, 1.3],
    rescale=1./255
)

val_test_datagen = ImageDataGenerator(rescale=1./255)

train_generator = train_datagen.flow_from_directory(
    train_dir,
    target_size=(img_height, img_width),
    color_mode='grayscale',
    class_mode='binary',
    shuffle=True,
    batch_size=batch_size
)

validation_generator = val_test_datagen.flow_from_directory(
    val_dir,
    target_size=(img_height, img_width),
    color_mode='grayscale',
    class_mode='binary',
    shuffle=False,
    batch_size=batch_size
)

test_generator = val_test_datagen.flow_from_directory(
    test_dir,
    target_size=(img_height, img_width),
    color_mode='grayscale',
    class_mode='binary',
    shuffle=False,
    batch_size=batch_size
)

#class names
class_names = list(train_generator.class_indices.keys())
print("Classes:", class_names)

#class weights to handle imbalance in the dataset as malignant samples are less than benign samples
class_weights = class_weight.compute_class_weight(
    'balanced',
    classes=np.unique(train_generator.classes),
    y=train_generator.classes
)



class_weights = dict(enumerate(class_weights))
print("Class weights:", class_weights)

#building the cnn model
inputs = Input(shape=(img_height, img_width, 1))

#block 1 - 32 filters this layer is called a conv
x = layers.Conv2D(32, (3,3), activation='relu', padding='same')(inputs)
x = layers.BatchNormalization()(x)
x = layers.MaxPooling2D((2,2))(x)

#block 2 - 64 filters
x = layers.Conv2D(64, (3,3), activation='relu', padding='same',
                  kernel_regularizer=regularizers.l2(0.001))(x)
x = layers.BatchNormalization()(x)
x = layers.MaxPooling2D((2,2))(x)

#block 3 - 128 filters
x = layers.Conv2D(128, (3,3), activation='relu', padding='same')(x)
x = layers.BatchNormalization()(x)
last_conv_layer = x
x = layers.MaxPooling2D((2,2))(x)

#fully connected layers with dropout
x = layers.GlobalAveragePooling2D()(x)
x = layers.Dense(128, activation='relu')(x)
x = layers.Dropout(0.5)(x)

outputs = layers.Dense(1, activation='sigmoid')(x)

model = models.Model(inputs, outputs)
model.compile(optimizer=Adam(learning_rate=5e-4),
              loss='binary_crossentropy',
              metrics=['accuracy'])

model.summary()

#early stopping and lr reduce callbacks to prevent overfitting and improve training efficiency
early_stop = EarlyStopping(monitor='val_loss', patience=8, restore_best_weights=True)
lr_reduce = ReduceLROnPlateau(monitor='val_loss', factor=0.5, patience=4)

#training the model
history = model.fit(
    train_generator,
    epochs=100,
    validation_data=validation_generator,
    callbacks=[early_stop, lr_reduce],
    class_weight=class_weights
)

#saving the model
model.save('CNN_model_OPTIMIZED.h5')

#plotting training history
df = pd.DataFrame(history.history)

plt.figure()
df[['loss', 'val_loss']].plot(title='Loss')
plt.savefig('loss_history.png')
plt.close()

plt.figure()
df[['accuracy', 'val_accuracy']].plot(title='Accuracy')
plt.savefig('accuracy_history.png')
plt.close()

#data evaluation on test set
loss, accuracy = model.evaluate(test_generator)
print(f"Test Loss: {loss:.4f}, Test Accuracy: {accuracy*100:.2f}%")

test_metrics = pd.DataFrame({"loss":[loss], "accuracy":[accuracy]})
test_metrics.to_csv("test_metrics.csv", index=False)

#confusion matrix and classification report
y_pred_prob = model.predict(test_generator)
y_pred = (y_pred_prob > 0.5).astype(int).flatten()
y_true = test_generator.classes

cm = confusion_matrix(y_true, y_pred)
plt.figure(figsize=(6,5))
sns.heatmap(cm, annot=True, fmt='d', xticklabels=class_names, yticklabels=class_names, cmap='Blues')
plt.xlabel('Predicted')
plt.ylabel('True')
plt.title('Confusion Matrix')
plt.savefig('confusion_matrix.png')
plt.close()

#saving
report = classification_report(y_true, y_pred, target_names=class_names, output_dict=True)
pd.DataFrame(report).to_csv("classification_report.csv")

#grad-cam implementation to visualize model's attention on the input image
def make_gradcam_heatmap(img_array, model, last_conv_layer):
    #creating a model that outputs both the last convolutional layer and the final predictions
    grad_model = tf.keras.models.Model(
        inputs=model.input,
        outputs=[last_conv_layer, model.output]
    )
    
    #gradient tape to compute gradients of the predicted class with respect to the output feature maps of the last convolutional layer
    with tf.GradientTape() as tape:
        conv_outputs, predictions = grad_model(img_array)
        loss = predictions[:, 0]
    
    #computing the gradients and pooling them to get the importance of each feature map
    grads = tape.gradient(loss, conv_outputs)
    pooled_grads = tf.reduce_mean(grads, axis=(0,1,2))
    conv_outputs = conv_outputs[0]
    heatmap = conv_outputs @ pooled_grads[..., tf.newaxis]
    heatmap = tf.squeeze(heatmap)

    #0,1 for visualization purposes, negative values are set to 0 and the heatmap is scaled to the maximum value
    heatmap = tf.maximum(heatmap, 0) / tf.math.reduce_max(heatmap)
    return heatmap.numpy()

#function to display the original image with the grad-cam heatmap superimposed on it, using a colormap for better visualization and saving the result as an image file
def display_gradcam(img, heatmap, alpha=0.4, filename="gradcam.png"):
    heatmap = np.uint8(255 * heatmap)
    heatmap = tf.image.resize(heatmap[..., np.newaxis], (img_height, img_width)).numpy()
    heatmap = np.squeeze(heatmap)
    heatmap = plt.cm.jet(heatmap)[..., :3]

    #dataset images are grayscale but the heatmap is in RGB format, so we need to ensure they have the same number of channels for superimposition
    if img.shape[-1] == 1:
        img = np.repeat(img, 3, axis=-1)

    superimposed = heatmap * alpha + img
    superimposed = np.clip(superimposed, 0, 1)

    plt.imshow(superimposed)
    plt.axis('off')
    plt.title("Grad-CAM")
    plt.savefig(filename)
    plt.close()

#generating grad-cam heatmap for a sample image from the test set
x_batch, _ = next(test_generator)
img = x_batch[0]
img_array = np.expand_dims(img, axis=0)
heatmap = make_gradcam_heatmap(img_array, model, last_conv_layer)
display_gradcam(img, heatmap, filename="gradcam_sample.png")

#sample predictions visualization
fig, axes = plt.subplots(1,10, figsize=(20,4))
x_sample = x_batch[:10]
y_preds = model.predict(x_sample).flatten()
labels = ["malignant" if p>0.5 else "benign" for p in y_preds]

for i in range(10):
    axes[i].imshow(x_sample[i].squeeze(), cmap='gray')
    axes[i].set_title(labels[i])
    axes[i].axis('off')

plt.tight_layout()
plt.savefig("sample_predictions.png")
plt.close()