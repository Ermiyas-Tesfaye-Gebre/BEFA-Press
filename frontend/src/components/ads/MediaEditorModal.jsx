import { useState, useRef, useEffect } from 'react';
import Cropper from 'react-easy-crop';
import Slider from 'rc-slider';
import 'rc-slider/assets/index.css';
import { Loader2, Crop, Check, X, RotateCw, ZoomIn, Play, Pause, Scissors } from 'lucide-react';
import getCroppedImg from '../../utils/canvasUtils';

// Parse "WxH" string to aspect ratio
const getAspectRatio = (sizeString) => {
    if (!sizeString) return 16 / 9; // default
    const [w, h] = sizeString.split('x').map(Number);
    return w / h;
};

const MediaEditorModal = ({ file, adSize, onSave, onCancel, type }) => {
    const [loading, setLoading] = useState(false);
    
    // --- Image State ---
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
    const [imageSrc, setImageSrc] = useState(null);

    // --- Video State ---
    const [videoSrc, setVideoSrc] = useState(null);
    const [videoDuration, setVideoDuration] = useState(0);
    const [trimRange, setTrimRange] = useState([0, 10]); // start, end in seconds
    const [isPlaying, setIsPlaying] = useState(false);
    const videoRef = useRef(null);

    // Initialize source from File
    useEffect(() => {
        if (!file) return;
        const objectUrl = URL.createObjectURL(file);
        if (type === 'image') {
            setImageSrc(objectUrl);
        } else {
            setVideoSrc(objectUrl);
        }
        return () => URL.revokeObjectURL(objectUrl);
    }, [file, type]);

    const aspect = getAspectRatio(adSize);

    // IMAGE: Save handler
    const handleSaveImage = async () => {
        setLoading(true);
        try {
            const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels, rotation);
            const croppedFile = new File([croppedBlob], file.name, { type: file.type });
            onSave(croppedFile, null); 
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    // VIDEO: Save handler
    const handleSaveVideo = () => {
        setLoading(true);
        const start = trimRange[0];
        const end = trimRange[1];
        const finalStart = Math.max(0, start);
        const finalEnd = Math.min(videoDuration, end);

        let transformParts = [];
        if (finalStart > 0.1) transformParts.push(`so_${finalStart.toFixed(1)}`);
        if (finalEnd < videoDuration - 0.1) transformParts.push(`eo_${finalEnd.toFixed(1)}`);
        
        const transformString = transformParts.join(',');
        onSave(file, transformString); 
        setLoading(false);
    };

    // Video Loaded Metadata
    const onVideoLoaded = (e) => {
        const duration = e.target.duration;
        setVideoDuration(duration);
        setTrimRange([0, duration]);
    };

    const togglePlay = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
                setIsPlaying(false);
            } else {
                videoRef.current.play();
                setIsPlaying(true);
            }
        }
    };

    // Sync play time with slider
    useEffect(() => {
        const vid = videoRef.current;
        if (!vid) return;
        
        const checkTime = () => {
            if (vid.currentTime >= trimRange[1]) {
                vid.pause();
                setIsPlaying(false);
                vid.currentTime = trimRange[0];
            }
        };

        vid.addEventListener('timeupdate', checkTime);
        return () => vid.removeEventListener('timeupdate', checkTime);
    }, [trimRange]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full h-[90vh] flex flex-col overflow-hidden">
                
                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b bg-neutral-50 px-6 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary-100 text-primary-600 rounded-lg">
                            {type === 'image' ? <Crop className="w-5 h-5" /> : <Scissors className="w-5 h-5" />}
                        </div>
                        <div>
                            <h3 className="font-bold text-lg text-neutral-800 leading-tight">
                                {type === 'image' ? 'Edit Image' : 'Trim Video'}
                            </h3>
                            <p className="text-xs text-neutral-500">
                                Fit to placement: <span className="font-mono font-bold text-neutral-700">{adSize}</span>
                            </p>
                        </div>
                    </div>
                    <button onClick={onCancel} className="p-2 hover:bg-neutral-100 rounded-full text-neutral-500 hover:text-neutral-700 transition">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Body - Forced relative positioning and z-index context */}
                <div className="flex-1 relative bg-neutral-900 w-full overflow-hidden">
                    {type === 'image' && imageSrc && (
                        <div className="absolute inset-0 w-full h-full">
                            <Cropper
                                image={imageSrc}
                                crop={crop}
                                zoom={zoom}
                                rotation={rotation}
                                aspect={aspect}
                                onCropChange={setCrop}
                                onCropComplete={(_, croppedAreaPixels) => setCroppedAreaPixels(croppedAreaPixels)}
                                onZoomChange={setZoom}
                                onRotationChange={setRotation}
                                objectFit="contain"
                                showGrid={true}
                            />
                        </div>
                    )}

                    {type === 'video' && videoSrc && (
                        <div className="w-full h-full flex items-center justify-center relative bg-black">
                            <video 
                                ref={videoRef}
                                src={videoSrc} 
                                className="max-h-full max-w-full outline-none"
                                onLoadedMetadata={onVideoLoaded}
                                onClick={togglePlay}
                            />
                            {!isPlaying && (
                                <button 
                                    onClick={togglePlay}
                                    className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/30 transition group"
                                >
                                    <div className="bg-white/90 p-5 rounded-full shadow-lg group-hover:scale-110 transition-transform">
                                        <Play className="w-8 h-8 text-neutral-900 fill-neutral-900 ml-1" />
                                    </div>
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Controls - Fixed height at bottom */}
                <div className="p-6 bg-white border-t space-y-6 shrink-0 z-10 relative">
                    
                    {/* Image Controls */}
                    {type === 'image' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-2">
                                    <ZoomIn className="w-3 h-3" /> Zoom
                                </label>
                                <div className="px-2">
                                    <Slider 
                                        min={1} max={3} step={0.1} 
                                        value={zoom} 
                                        onChange={setZoom}
                                        trackStyle={{ backgroundColor: '#2563eb', height: 6 }}
                                        handleStyle={{ borderColor: '#2563eb', backgroundColor: '#fff', opacity: 1, height: 18, width: 18, marginTop: -6, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                                        railStyle={{ backgroundColor: '#e5e7eb', height: 6 }}
                                    />
                                </div>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-2">
                                    <RotateCw className="w-3 h-3" /> Rotation ({rotation}°)
                                </label>
                                <div className="px-2">
                                    <Slider 
                                        min={0} max={360} step={1} 
                                        value={rotation} 
                                        onChange={setRotation} 
                                        trackStyle={{ backgroundColor: '#2563eb', height: 6 }}
                                        handleStyle={{ borderColor: '#2563eb', backgroundColor: '#fff', opacity: 1, height: 18, width: 18, marginTop: -6, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                                        railStyle={{ backgroundColor: '#e5e7eb', height: 6 }}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Video Controls */}
                    {type === 'video' && (
                        <div className="flex flex-col gap-3">
                             <div className="flex justify-between text-xs font-mono font-medium text-neutral-500">
                                <span>Start: {trimRange[0].toFixed(1)}s</span>
                                <span>End: {trimRange[1].toFixed(1)}s</span>
                                <span>Duration: {(trimRange[1] - trimRange[0]).toFixed(1)}s</span>
                            </div>
                            <div className="px-2">
                                <Slider
                                    range
                                    min={0}
                                    max={videoDuration > 0 ? videoDuration : 100}
                                    step={0.1}
                                    value={trimRange}
                                    onChange={(val) => {
                                        setTrimRange(val);
                                        // Seek to start on change for preview
                                        if (videoRef.current && Math.abs(videoRef.current.currentTime - val[0]) > 0.5) {
                                            videoRef.current.currentTime = val[0];
                                        }
                                    }}
                                    trackStyle={[{ backgroundColor: '#2563eb', height: 6 }]}
                                    handleStyle={[
                                        { borderColor: '#2563eb', backgroundColor: '#fff', height: 20, width: 20, marginTop: -7, opacity: 1, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
                                        { borderColor: '#2563eb', backgroundColor: '#fff', height: 20, width: 20, marginTop: -7, opacity: 1, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }
                                    ]}
                                    railStyle={{ backgroundColor: '#e5e7eb', height: 6 }}
                                />
                            </div>
                        </div>
                    )}

                    {/* Footer Actions */}
                    <div className="flex justify-between items-center pt-2 border-t border-neutral-100 mt-2">
                        <span className="text-xs text-neutral-400">
                            {type === 'image' ? 'Drag image to pan position.' : 'Drag slider handles to trim video length.'}
                        </span>
                        <div className="flex gap-3">
                            <button 
                                onClick={onCancel}
                                className="px-5 py-2.5 border border-neutral-300 rounded-lg text-neutral-700 hover:bg-neutral-50 hover:border-neutral-400 font-medium transition"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={type === 'image' ? handleSaveImage : handleSaveVideo}
                                disabled={loading}
                                className="px-6 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium flex items-center gap-2 shadow-sm hover:shadow transition disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                                {type === 'image' ? 'Crop & Upload' : 'Trim & Upload'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MediaEditorModal;
