import cv2
import numpy as np
import os
import urllib.request
import json
import sys
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Image path parameter is required"}))
        sys.exit(1)

    image_path = sys.argv[1]
    
    # Resolve absolute paths relative to this script
    script_dir = os.path.dirname(os.path.abspath(__file__))
    openface_model_path = os.path.join(script_dir, "nn4.small2.v1.t7")
    openface_model_url = "https://raw.githubusercontent.com/pyannote/pyannote-data/master/openface.nn4.small2.v1.t7"

    blazeface_model_path = os.path.join(script_dir, "blaze_face_short_range.tflite")
    blazeface_model_url = "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite"

    # 1. Download OpenFace model if not exists
    if not os.path.exists(openface_model_path):
        print(f"Downloading OpenFace 128-d model...", file=sys.stderr)
        try:
            req = urllib.request.Request(
                openface_model_url, 
                headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
            )
            with urllib.request.urlopen(req) as response, open(openface_model_path, 'wb') as out_file:
                out_file.write(response.read())
            print("OpenFace model downloaded.", file=sys.stderr)
        except Exception as e:
            print(json.dumps({"error": f"Failed to download OpenFace model: {str(e)}"}))
            sys.exit(1)

    # 2. Download BlazeFace model if not exists
    if not os.path.exists(blazeface_model_path):
        print(f"Downloading BlazeFace detector model...", file=sys.stderr)
        try:
            urllib.request.urlretrieve(blazeface_model_url, blazeface_model_path)
            print("BlazeFace model downloaded.", file=sys.stderr)
        except Exception as e:
            print(json.dumps({"error": f"Failed to download BlazeFace model: {str(e)}"}))
            sys.exit(1)

    # 3. Load OpenFace model
    try:
        net = cv2.dnn.readNetFromTorch(openface_model_path)
    except Exception as e:
        print(json.dumps({"error": f"Failed to load OpenFace model: {str(e)}"}))
        sys.exit(1)

    # 4. Load MediaPipe FaceDetector
    try:
        base_options = python.BaseOptions(model_asset_path=blazeface_model_path)
        options = vision.FaceDetectorOptions(base_options=base_options)
        detector = vision.FaceDetector.create_from_options(options)
    except Exception as e:
        print(json.dumps({"error": f"Failed to load BlazeFace detector: {str(e)}"}))
        sys.exit(1)

    # 5. Load image
    if not os.path.exists(image_path):
        print(json.dumps({"error": f"Image file not found at path: {image_path}"}))
        sys.exit(1)
        
    img = cv2.imread(image_path)
    if img is None:
        print(json.dumps({"error": "Could not read image file."}))
        sys.exit(1)

    # Convert to RGB for MediaPipe
    rgb_img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_img)

    # Run detection
    try:
        detection_result = detector.detect(mp_image)
    except Exception as e:
        print(json.dumps({"error": f"MediaPipe detection failed: {str(e)}"}))
        sys.exit(1)

    if not detection_result.detections:
        print(json.dumps({"error": "No face detected"}))
        sys.exit(0)

    # Crop the first detected face
    bbox = detection_result.detections[0].bounding_box
    x = int(bbox.origin_x)
    y = int(bbox.origin_y)
    w = int(bbox.width)
    h = int(bbox.height)

    # Clamp coordinates to image boundaries
    x = max(0, x)
    y = max(0, y)
    w = min(w, img.shape[1] - x)
    h = min(h, img.shape[0] - y)

    if w <= 0 or h <= 0:
        print(json.dumps({"error": "Invalid bounding box detected"}))
        sys.exit(1)

    face_img = img[y:y+h, x:x+w]

    # OpenFace model expects 96x96 image, RGB format, normalized to 0-1
    face_img = cv2.resize(face_img, (96, 96))
    
    # Create 4D blob from image
    blob = cv2.dnn.blobFromImage(
        face_img, 
        scalefactor=1.0/255.0, 
        size=(96, 96), 
        mean=(0, 0, 0), 
        swapRB=True, 
        crop=False
    )

    # Run forward pass through OpenFace net
    try:
        net.setInput(blob)
        embedding = net.forward()  # shape (1, 128)
        
        # Output descriptor array as a JSON string
        descriptor_list = embedding[0].tolist()
        print(json.dumps(descriptor_list))
    except Exception as e:
        print(json.dumps({"error": f"Model inference failed: {str(e)}"}))
        sys.exit(1)

if __name__ == "__main__":
    main()
