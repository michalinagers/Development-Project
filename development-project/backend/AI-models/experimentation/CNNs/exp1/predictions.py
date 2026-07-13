import numpy as np
import tensorflow as tf
from tensorflow.keras.preprocessing.image import ImageDataGenerator
import os
import matplotlib.pyplot as plt

# paths
data_dir = 'dataset' #directory with class subfolders
img_height, img_width = 128, 128
class_names = ['benign', 'malignant']

train_dir = os.path.join(data_dir, 'train')
val_dir = os.path.join(data_dir, 'val')
test_dir = os.path.join(data_dir, 'test')

# load model
model = tf.keras.models.load_model("CNN_model_EXP1.h5")

# load test generator without training (has been done in CNN.py)
datagen = ImageDataGenerator(rescale=1./255)

test_generator = datagen.flow_from_directory(
    test_dir,
    target_size=(img_height, img_width),
    class_mode='categorical',
    shuffle=False
)

#rebuilding correct class order
index_to_class = {v: k for k, v in test_generator.class_indices.items()}
class_names = [index_to_class[i] for i in range(len(index_to_class))]
print("Correct class order:", class_names)

#running precitions
y_pred_prob = model.predict(test_generator)
y_pred = np.argmax(y_pred_prob, axis=1)

x_all, y_all = [], []
for i in range(len(test_generator)):
    x_batch, y_batch = test_generator[i]
    x_all.append(x_batch)
    y_all.append(y_batch)

x_all = np.vstack(x_all)
y_all = np.vstack(y_all)

#randomly selecting 10 images from all images to check if predictions are correct after testing
indices = np.random.choice(len(x_all), size=10, replace=False)
x_sample = x_all[indices]
y_sample_true = y_all[indices]

#predicting on the chosen sample of 10 images
y_proba = model.predict(x_sample)
classes_pred = np.argmax(y_proba, axis=1)

#plotting images with predicted labels
fig, axes = plt.subplots(1, 10, figsize=(20, 4))
for i in range(10):
    axes[i].imshow(x_sample[i])
    axes[i].set_title(f"Pred: {class_names[classes_pred[i]]}")
    axes[i].axis('off')
plt.tight_layout()
plt.show()