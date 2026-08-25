import cv2
import time
import os
import urllib.request
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision

def run_live_face_detection():
    # Paths for model
    script_dir = os.path.dirname(os.path.abspath(__file__))
    model_path = os.path.join(script_dir, "blaze_face_short_range.tflite")
    model_url = "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite"

    # Download model if not exists
    if not os.path.exists(model_path):
        print("Downloading BlazeFace model...", flush=True)
        try:
            urllib.request.urlretrieve(model_url, model_path)
            print("Download successful.", flush=True)
        except Exception as e:
            print(f"Error downloading model: {e}", flush=True)
            return

    # Initialize MediaPipe Tasks FaceDetector
    try:
        base_options = python.BaseOptions(model_asset_path=model_path)
        options = vision.FaceDetectorOptions(base_options=base_options)
        detector = vision.FaceDetector.create_from_options(options)
    except Exception as e:
        print(f"Error initializing MediaPipe FaceDetector: {e}", flush=True)
        return

    # Initialize Webcam
    print("Initializing webcam...", flush=True)
    cap = cv2.VideoCapture(0)
    
    if not cap.isOpened():
        print("Error: Could not open webcam. Ensure it's not being used by another application.", flush=True)
        return

    # Set camera resolution
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

    print("\n=============================================")
    print("  BEFA Press Live Face Detection (MediaPipe) ")
    print("=============================================")
    print("  Controls:")
    print("    - Press 's' to save a screenshot of the face")
    print("    - Press 'q' or 'ESC' to exit")
    print("=============================================\n", flush=True)

    prev_time = 0

    while cap.isOpened():
        success, frame = cap.read()
        if not success:
            print("Ignoring empty camera frame.", flush=True)
            continue

        # Flip the image horizontally for a selfie-view display
        frame = cv2.flip(frame, 1)

        # Convert to RGB (MediaPipe expects RGB)
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        
        # Convert OpenCV frame to MediaPipe Image
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_frame)
        
        # Run detection
        try:
            detection_result = detector.detect(mp_image)
        except Exception as e:
            print(f"Detection error: {e}", flush=True)
            break

        # FPS Calculation
        current_time = time.time()
        fps = 1 / (current_time - prev_time) if (current_time - prev_time) > 0 else 0
        prev_time = current_time

        # Draw detections
        if detection_result.detections:
            for detection in detection_result.detections:
                bbox = detection.bounding_box
                x = int(bbox.origin_x)
                y = int(bbox.origin_y)
                w = int(bbox.width)
                h = int(bbox.height)

                # Clamp bounding box values to frame dimensions
                x = max(0, x)
                y = max(0, y)
                w = min(w, frame.shape[1] - x)
                h = min(h, frame.shape[0] - y)

                # Draw face bounding box (Green)
                cv2.rectangle(frame, (x, y), (x + w, y + h), (0, 255, 0), 3)
                
                # Show "✓ Face Detected" status text above box
                cv2.putText(
                    frame, "Face Detected", (x, max(y - 10, 20)),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2, cv2.LINE_AA
                )
                
                # Draw keypoints if available (e.g., eyes, nose, mouth)
                if detection.keypoints:
                    for kp in detection.keypoints:
                        kpx = int(kp.x * frame.shape[1])
                        kpy = int(kp.y * frame.shape[0])
                        cv2.circle(frame, (kpx, kpy), 3, (255, 0, 0), -1)

        # Display FPS on screen
        cv2.putText(
            frame, f"FPS: {int(fps)}", (10, 30),
            cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2, cv2.LINE_AA
        )

        # Show the output window
        cv2.imshow('BEFA Press Live Face Verification', frame)

        # Handle key presses
        key = cv2.waitKey(1) & 0xFF
        if key == ord('q') or key == 27:  # 'q' or ESC
            break
        elif key == ord('s'):
            filename = f"face_capture_{int(time.time())}.jpg"
            cv2.imwrite(filename, frame)
            print(f"Screenshot saved as {filename}", flush=True)

    # Release resources
    cap.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    run_live_face_detection()
