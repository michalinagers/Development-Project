# Using Artificial Intelligence to detect Breast Cancer in Women - Development Project

AI project - won 1st place in the Development Project Poster Competition at the Student Showcase at Sheffield Hallam University. 

Project focused on developing and evaluating AI models for breast cancer detection and exploring how AI could support professionals in medical settings. To address interpretability challenges often found in AI systems, I implemented the explainable AI technique Grad-CAM, which provided visual explanations for the model’s predictions.

In addition to this, I also developed an application with integrated AI models to demonstrate their potential use in medical settings.

To run API which connects AI model to the Front-end:

**uvicorn api:app --reload**

Uvicorn running on http://127.0.0.1:8000

For CNNs and Pre-trained models use Python 3.13.2

For ViT use Python 3.10.0

To run Back-end:
**cd backend**
**npx node server.js**

To run Front-end:
**cd frontend**
**npm start**

For automated tests: 
**pip install selenium**

To start a test:
**node (filename)
e.g. node script1.js**

Dataset which has been used for AI model training: https://www.kaggle.com/datasets/vuppalaadithyasairam/ultrasound-breast-images-for-breast-cancer/data

Dataset which has been used for validation of AI models: https://www.kaggle.com/datasets/aryashah2k/breast-ultrasound-images-dataset

[![image-2026-07-13-203550202.png](https://i.postimg.cc/R0rDZ9GB/image-2026-07-13-203550202.png)](https://postimg.cc/5X33shZ7)

# Installation Commands

### Python

- `pip install kaggle`
- `pip install tensorflow keras keras-tuner tensorflow-hub`
- `pip install pandas matplotlib seaborn scikit-learn`
- `pip install opencv-python`
- `pip install fastapi uvicorn python-multipart`
- `pip install sqlalchemy psycopg2-binary`
- `pip install python-jose passlib[bcrypt]`
- `pip install boto3 redis celery`
- `pip install pillow numpy torch`

### Node.js

- `npm install axios`
- `npm install express cors`

For more requirements, please see requirements.txt
