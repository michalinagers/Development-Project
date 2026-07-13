import os
import io
import numpy as np
import tensorflow as tf
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import cv2
from tensorflow.keras.models import Model
import base64

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(BASE_DIR, "AI-models", "models", "CNN_model_OPTIMIZED.h5")

model = tf.keras.models.load_model(model_path)
IMG_SIZE = 128


def preprocess_image(image):
    image = image.convert("L")
    image = image.resize((IMG_SIZE, IMG_SIZE))
    image = np.array(image).astype("float32") / 255.0
    image = np.expand_dims(image, axis=-1)
    image = np.expand_dims(image, axis=0)
    return image


def get_gradcam(image, model, class_idx=0):
    last_conv_layer = None

    #finding the last convolutional layer in the model for Grad-CAM (cnn block 3 in this case)
    for layer in reversed(model.layers):
        if "conv" in layer.name:
            last_conv_layer = layer
            break
    
    #debugging
    if last_conv_layer is None:
        raise ValueError("No convolutional layer found for Grad-CAM.")

    #creating a gradcam model of both last convolutional layer and final output prediction
    grad_model = Model([model.inputs], [last_conv_layer.output, model.output])

    #gradient tape to see what the model is focusing on for the predicted class
    with tf.GradientTape() as tape:
        conv_outputs, predictions = grad_model(image)
        loss = predictions[:, class_idx]

    #what the model is focusing on for the predicted class, pooling the gradients to get importance of each feature map and creating the heatmap
    grads = tape.gradient(loss, conv_outputs)
    pooled_grads = tf.reduce_mean(grads, axis=tuple(range(len(grads.shape) - 1)))
    conv_outputs = conv_outputs[0]
    heatmap = conv_outputs @ pooled_grads[..., tf.newaxis]
    heatmap = tf.squeeze(heatmap)
    heatmap = tf.maximum(heatmap, 0) / (tf.reduce_max(heatmap) + 1e-10)
    heatmap = np.uint8(255 * heatmap.numpy())

    return heatmap


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert("RGB")

        img_array = preprocess_image(image)

        pred_val = model.predict(img_array, verbose=0)[0][0]

        label = "malignant" if pred_val > 0.5 else "benign"
        confidence = float(pred_val if pred_val > 0.5 else 1 - pred_val)

        heatmap = get_gradcam(img_array, model, class_idx=0)

        heatmap_resized = cv2.resize(heatmap, (image.width, image.height))
        heatmap_color = cv2.applyColorMap(heatmap_resized, cv2.COLORMAP_JET)

        original = np.array(image)
        superimposed = cv2.addWeighted(original, 0.6, heatmap_color, 0.4, 0)

        buffered = io.BytesIO()
        Image.fromarray(superimposed).save(buffered, format="PNG")
        gradcam_b64 = base64.b64encode(buffered.getvalue()).decode("utf-8")

        return {
            "prediction": label,
            "confidence": confidence,
            "gradcam": f"data:image/png;base64,{gradcam_b64}"
        }

    except Exception as e:
        return {"error": str(e)}


@app.get("/test-model")
def test_model():
    try:
        image = Image.open("test.png")
        img_array = preprocess_image(image)

        pred_val = model.predict(img_array, verbose=0)[0][0]
        label = "malignant" if pred_val > 0.5 else "benign"

        return {
            "prediction": label,
            "raw_score": float(pred_val)
        }

    except Exception as e:
        return {"error": str(e)}