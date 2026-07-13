import os
import numpy as np
import tensorflow as tf
import streamlit as st
from PIL import Image
import mediapipe as mp

#configuration 
MODEL_DIR = "models"
MODEL_OPTIONS = {
    "CNN (Experiment 1)": "CNN_model_EXP1.h5",
    "CNN (Experiment 2)": "CNN_model_EXP2.h5",
    "MobileNetV2 (Experiment 1)": "MobileNetV2_model_EXP1.h5",
    "MobileNetV2": "MobileNetV2_model_EXP2.h5",
    "ResNet50": "ResNet50_model.h5",
    "DenseNet169": "DenseNet169_model.h5",
}

IMG_HEIGHT = 128
IMG_WIDTH = 128

st.set_page_config(page_title="Breast Cancer Detection in Women using Artificial Intelligence", layout="centered")
st.title("Breast Cancer Detection in Women using AI")

#model selection dropdown
st.sidebar.header("Model Selection")
selected_model_name = st.sidebar.selectbox("Choose model", list(MODEL_OPTIONS.keys()))
model_path = os.path.join(MODEL_DIR, MODEL_OPTIONS[selected_model_name])

if not os.path.exists(model_path):
    st.error(f"Model file not found:\n{model_path}")
    st.stop()

@st.cache_resource
def load_model(path):
    return tf.keras.models.load_model(path)

model = load_model(model_path)
st.sidebar.success(f"Loaded: {selected_model_name}")

class_indices = {'benign': 0, 'malignant': 1}

index_to_class = {v: k for k, v in class_indices.items()}
CLASS_NAMES = [index_to_class[i] for i in range(len(index_to_class))]

#iamge preprocessing function
def preprocess_image(image: Image.Image):
    image = image.convert("RGB").resize((IMG_WIDTH, IMG_HEIGHT))
    arr = np.array(image) / 255.0
    return np.expand_dims(arr, axis=0)

#file uploading section
uploaded_file = st.file_uploader("Upload an image", type=["jpg", "jpeg", "png"])
if uploaded_file is not None:
    image = Image.open(uploaded_file)
    st.image(image, caption="Uploaded image")

    if st.button("Predict"):
        x = preprocess_image(image)
        preds = model.predict(x)[0]
        idx = np.argmax(preds)

        st.subheader("Prediction")
        st.write(f"Class: {CLASS_NAMES[idx]}")
        st.write(f"Confidence: {preds[idx]*100:.2f}%")
        st.bar_chart({CLASS_NAMES[i]: float(preds[i]) for i in range(len(CLASS_NAMES))})