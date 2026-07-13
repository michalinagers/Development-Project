import tensorflow as tf
from tensorflow.keras import layers, models
import os
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import confusion_matrix
import pandas as pd

#define paths and parameters
data_dir = 'dataset'
img_height, img_width = 128, 128
batch_size = 16
AUTOTUNE = tf.data.AUTOTUNE

#getting image paths and labels
def get_image_paths_and_labels(base_dir):
    class_names = sorted(os.listdir(base_dir))
    paths = []
    labels = []
    for idx, class_name in enumerate(class_names):
        class_dir = os.path.join(base_dir, class_name)
        for fname in os.listdir(class_dir):
            paths.append(os.path.join(class_dir, fname))
            labels.append(idx)
    return paths, labels, class_names

train_paths, train_labels, class_names = get_image_paths_and_labels(os.path.join(data_dir, 'train'))
val_paths, val_labels, _ = get_image_paths_and_labels(os.path.join(data_dir, 'val'))
test_paths, test_labels, _ = get_image_paths_and_labels(os.path.join(data_dir, 'test'))

num_classes = len(class_names)

#data processing function 
def process_image(path, label):
    try:
        img = tf.io.read_file(path)
        img = tf.image.decode_jpeg(img, channels=3)
        img = tf.image.resize(img, [img_height, img_width])
        img = img / 255.0
    except:
        #if there's an error loading the image, return a blank image and the label (this will be ignored during training)
        img = tf.zeros([img_height, img_width, 3])
    return img, tf.one_hot(label, num_classes)

def create_dataset(paths, labels, shuffle=True):
    dataset = tf.data.Dataset.from_tensor_slices((paths, labels))
    dataset = dataset.map(process_image, num_parallel_calls=AUTOTUNE)
    if shuffle:
        dataset = dataset.shuffle(buffer_size=len(paths))
    dataset = dataset.batch(batch_size).prefetch(AUTOTUNE)
    return dataset

train_dataset = create_dataset(train_paths, train_labels)
val_dataset = create_dataset(val_paths, val_labels, shuffle=False)
test_dataset = create_dataset(test_paths, test_labels, shuffle=False)

#vision transformer components
def transformer_encoder(inputs, head_size, num_heads, ff_dim, dropout=0):
    x = layers.LayerNormalization(epsilon=1e-6)(inputs)
    x = layers.MultiHeadAttention(num_heads=num_heads, key_dim=head_size, dropout=dropout)(x, x)
    x = layers.Add()([x, inputs])
    
    y = layers.LayerNormalization(epsilon=1e-6)(x)
    y = layers.Dense(ff_dim, activation="relu")(y)
    y = layers.Dropout(dropout)(y)
    y = layers.Dense(inputs.shape[-1])(y)
    return layers.Add()([x, y])

#cnn + vision transformer model
inputs = layers.Input(shape=(img_height, img_width, 3))

#cnn feature extractor
x = layers.Conv2D(32, (3,3), activation='relu', padding='same')(inputs)
x = layers.MaxPooling2D(2,2)(x)
x = layers.Dropout(0.25)(x)

x = layers.Conv2D(64, (3,3), activation='relu', padding='same')(x)
x = layers.MaxPooling2D(2,2)(x)
x = layers.Dropout(0.25)(x)

x = layers.Conv2D(128, (3,3), activation='relu', padding='same')(x)
x = layers.MaxPooling2D(2,2)(x)
x = layers.Dropout(0.25)(x)

#preparing for transformer by reshaping to (num_patches, patch_dim)
shape_before_flatten = x.shape[1:3]
num_patches = shape_before_flatten[0] * shape_before_flatten[1]
patch_dim = x.shape[-1]

x = layers.Reshape((num_patches, patch_dim))(x)

#transformer encoder blocks
for _ in range(2):
    x = transformer_encoder(x, head_size=64, num_heads=4, ff_dim=128, dropout=0.1)

x = layers.GlobalAveragePooling1D()(x)
x = layers.Dense(128, activation='relu')(x)
x = layers.Dropout(0.5)(x)
outputs = layers.Dense(num_classes, activation='softmax')(x)

model = models.Model(inputs, outputs)

model.compile(
    optimizer='adam',
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

model.summary()

#training with early stopping
early_stop = tf.keras.callbacks.EarlyStopping(
    monitor='val_loss',
    patience=5,
    restore_best_weights=True
)

history = model.fit(
    train_dataset,
    epochs=30,
    validation_data=val_dataset,
    callbacks=[early_stop]
)

#saving the model after training
model.save('CNN_ViT_fixed2.h5')

#plotting training history
df = pd.DataFrame(history.history)

plt.figure()
df[['loss', 'val_loss']].plot(title='Loss vs Validation Loss')
plt.savefig('loss_vs_val_loss.png')  #saving figures
plt.close()

plt.figure()
df[['accuracy', 'val_accuracy']].plot(title='Accuracy vs Validation Accuracy')
plt.savefig('accuracy_vs_val_accuracy.png')  #saving figures
plt.close()

#evaluation on the test set
loss, accuracy = model.evaluate(test_dataset)
print(f"Test Accuracy: {accuracy * 100:.2f}%")

#predicting on the test set and generating confusion matrix and sample predictions
y_pred_prob = model.predict(test_dataset)
y_pred = np.argmax(y_pred_prob, axis=1)

#getting true labels from the test dataset
y_true = np.concatenate([y for x, y in test_dataset], axis=0)
y_true = np.argmax(y_true, axis=1)

#plotting confusion matrix
cm = confusion_matrix(y_true, y_pred)
plt.figure(figsize=(8,6))
sns.heatmap(cm, annot=True, fmt='d', xticklabels=class_names, yticklabels=class_names, cmap='Blues')
plt.xlabel('Predicted')
plt.ylabel('True')
plt.title('Confusion Matrix')
plt.savefig('confusion_matrix.png')
plt.show()

#sample predictions on the test set
#taking a batch from test_dataset
for x_batch, y_batch in test_dataset.take(1):
    x_sample = x_batch[:10]  #first 10 images only

y_proba = model.predict(x_sample)
classes_pred = np.argmax(y_proba, axis=1)

fig, axes = plt.subplots(1, 10, figsize=(20,4))
for i in range(10):
    axes[i].imshow(x_sample[i])
    axes[i].set_title(f"Pred: {class_names[classes_pred[i]]}")
    axes[i].axis('off')
plt.tight_layout()
plt.savefig('sample_predictions.png') #saving sample predictions figure
plt.show()