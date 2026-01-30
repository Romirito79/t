import React, { useState, useEffect, useRef } from 'react';
import { Canvas, FabricImage, FabricText } from 'fabric';
import { HexColorPicker } from 'react-colorful';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { toast } from '../hooks/use-toast';
import axios from 'axios';
import { Loader2, Upload, Wand2, Type, FlipHorizontal, FlipVertical, RotateCw, RotateCcw, Trash2, ZoomIn, ZoomOut } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CustomTeeDesigner = () => {
  const canvasRef = useRef(null);
  const maskCanvasRef = useRef(null);
  const [canvas, setCanvas] = useState(null);
  const [selectedStyle, setSelectedStyle] = useState('black');
  const [tshirtImage, setTshirtImage] = useState('/blackfront.jpeg');
  const [uploadedImages, setUploadedImages] = useState([]);
  const [aiPrompt, setAiPrompt] = useState('');
  const [generatedImages, setGeneratedImages] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [mainText, setMainText] = useState('');
  const [secondaryText, setSecondaryText] = useState('');
  const [bottomText, setBottomText] = useState('');
  const [textColor, setTextColor] = useState('#ffffff');
  const [mainTextSize, setMainTextSize] = useState(48);
  const [selectedTextStyle, setSelectedTextStyle] = useState(null);
  const [stylizedText, setStylizedText] = useState('');
  const [isGeneratingText, setIsGeneratingText] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState({ adult: {}, kids: {} });
  const [isRemovingBg, setIsRemovingBg] = useState(false);
  const [keepOriginal, setKeepOriginal] = useState(false);
  const [selectedImageStyle, setSelectedImageStyle] = useState('none');
  const [selectedBackground, setSelectedBackground] = useState(null);
  const [selectedValentine, setSelectedValentine] = useState('none');
  const [selectedHearts, setSelectedHearts] = useState('none');
  const [selectedFlames, setSelectedFlames] = useState('none');
  const [selectedStars, setSelectedStars] = useState('none');
  const [selectedLightning, setSelectedLightning] = useState('none');
  const [showSizeModal, setShowSizeModal] = useState(false);

  // A4 size in pixels at 96 DPI: ~794 x 1123 pixels
  // For t-shirt, we'll use a reasonable print area
  const PRINT_AREA_WIDTH = 240;  // Width of printable area
  const PRINT_AREA_HEIGHT = 300; // Height of printable area

  // Only show Black and Green t-shirts
  const shirtStyles = [
    { id: 'black', name: 'Black Vintage Tee', image: '/vintagetee/artwork/black_icon.webp', tshirtImage: '/blackfront.jpeg' },
    { id: 'green', name: 'Green Vintage Tee', image: '/vintagetee/artwork/green_tee_icon.webp', tshirtImage: '/greenfront.jpeg' }
  ];

  const imageStyles = [
    { id: 'none', name: 'NONE' },
    { id: 'retro', name: 'RETRO' },
    { id: 'bw', name: 'B&W' },
    { id: 'paper', name: 'PAPER' },
    { id: 'glow', name: 'GLOW' }
  ];

  const textStyles = [
    { id: '16', name: 'Style 13', file: '16-Style_13-1757663272.webp' },
    { id: '19', name: 'Style 16', file: '19-style_16-1757663312.webp' },
    { id: '22', name: 'Style 19', file: '22-Style_19-1757663594.webp' },
    { id: '23', name: 'Y2K SWIRL', file: '23-Y2K_SWIRL-1757664096.webp' },
    { id: '29', name: 'GRADIENT ICE', file: '29-GRADIENT_ICE-1757665433.webp' },
    { id: '32', name: 'BLADE', file: '32-BLADE-1757666341.webp' },
    { id: '33', name: 'GRADIENT FONT', file: '33-GRADIENT_FONT-1757666450.webp' },
    { id: '36', name: 'WHITE GRADIENT', file: '36-WHITE_GRADIENT-1757720084.webp' },
    { id: '38', name: 'BLUE OLD', file: '38-BLUE_OLD-1757979109.webp' },
    { id: '39', name: 'SHINNY', file: '39-SHINNY-1757722128.webp' },
    { id: '40', name: 'ROMAN', file: '40-ROMAN-1757722293.webp' },
    { id: '41', name: 'THRASHER', file: '41-THRASHER-1757722445.webp' },
    { id: '42', name: 'BNW RECO', file: '42-BNW_RECO-1758002323.webp' },
    { id: '43', name: 'NIKE', file: '43-NIKE-1757979364.webp' },
    { id: '44', name: 'SHINNYSHINE', file: '44-SHINNYSHINE-1757980051.webp' },
    { id: '46', name: 'LIGHTENING', file: '46-LIGHTENING-1757980474.webp' },
    { id: '48', name: 'COUNTRY', file: '48-COUNTRY-1758001889.webp' },
    { id: '49', name: 'Gold Bling', file: '49-Gold_Bling-1758001764.webp' },
    { id: '50', name: 'DOUBLE GOLD', file: '50-DOUBLE_GOLD-1757980698.webp' },
    { id: '52', name: 'FLAMEBOY', file: '52-FLAMEBOY-1758175105.webp' },
    { id: '53', name: 'STREETART', file: '53-STREETART-1757667006.webp' },
    { id: '54', name: 'BRIGHT', file: '54-BRIGHT-1757670326.webp' },
    { id: '56', name: 'RACING', file: '56-RACING-1758019123.webp' },
    { id: '57', name: 'SPORTS', file: '57-SPORTS-1758019720.webp' },
    { id: '58', name: 'OLD STYLE', file: '58-OLD_STYLE-1758020501.webp' },
    { id: '60', name: 'DOOM', file: '60-DOOM-1758076040.webp' },
    { id: '61', name: 'COWBOY', file: '61-COWBOY-1767578343.webp' },
    { id: '62', name: 'Style 62', file: '62--1758080948.webp' },
    { id: '63', name: 'GIRLS', file: '63-GIRLS-1758186202.webp' },
    { id: '64', name: 'STAR POWER', file: '64-STAR_POWER-1758242962.webp' },
    { id: '65', name: 'GIRLY GIRL', file: '65-GIRLY_GIRL-1758242980.webp' },
    { id: '66', name: 'HORROR 2', file: '66-HORROR_2-1758242995.webp' },
    { id: '68', name: 'PINK CHROME', file: '68-PINK_CHRME-1758243763.webp' },
    { id: '69', name: 'STRANGER 2', file: '69-STRANGER_2-1758256342.webp' },
    { id: '81', name: 'BLUE AND WHITE', file: '81-BLUE_AND_WHITE-1767567877.webp' },
    { id: '83', name: 'VDAY', file: '83-VDAY-1767568624.webp' },
    { id: '84', name: 'CLASSIC SHINE', file: '84-CLASSIC_SHINE-1767582674.webp' },
    { id: '85', name: 'SILVER NEW', file: '85-SILVER_NEW-1767731036.webp' },
    { id: '86', name: 'STREET ART NEW', file: '86-STREET_ART_NEW-1767826459.webp' },
    { id: '88', name: 'ROMAN RED', file: '88-ROMAN_RED-1768964581.webp' }
  ];

  const backgrounds = Array.from({ length: 37 }, (_, i) => ({
    id: i + 1,
    thumb: `/vintagetee/artwork/background_image/${i + 1}.webp`,
    full: `/vintagetee/artwork/background_image/main/${i + 1}.webp`
  }));

  const valentines = [
    { id: 'boyfriend', name: 'Boyfriend' },
    { id: 'girlfriend', name: 'Girlfriend' },
    { id: 'husband', name: 'Hot Husband' },
    { id: 'wife', name: 'Hot Wife' }
  ];

  const adultSizes = ['S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'];
  const kidsSizes = ['2', '4', '6', '8', '10', '12', '14'];

  useEffect(() => {
    if (canvasRef.current && !canvas) {
      // Create canvas with A4 print area dimensions
      const fabricCanvas = new Canvas(canvasRef.current, {
        width: PRINT_AREA_WIDTH,
        height: PRINT_AREA_HEIGHT,
        backgroundColor: 'transparent'
      });
      
      // Enable object controls and boundaries
      fabricCanvas.on('object:moving', function(e) {
        const obj = e.target;
        restrictToCanvas(obj, fabricCanvas);
      });

      fabricCanvas.on('object:scaling', function(e) {
        const obj = e.target;
        restrictToCanvas(obj, fabricCanvas);
      });

      fabricCanvas.on('object:rotating', function(e) {
        const obj = e.target;
        restrictToCanvas(obj, fabricCanvas);
      });
      
      setCanvas(fabricCanvas);
      
      return () => {
        fabricCanvas.dispose();
      };
    }
  }, []);

  // Restrict objects to stay within canvas boundaries (A4 print area)
  const restrictToCanvas = (obj, canvasInstance) => {
    const objBound = obj.getBoundingRect();
    
    // Left boundary
    if (objBound.left < 0) {
      obj.left = Math.max(obj.left, obj.left - objBound.left);
    }
    // Top boundary
    if (objBound.top < 0) {
      obj.top = Math.max(obj.top, obj.top - objBound.top);
    }
    // Right boundary
    if (objBound.left + objBound.width > canvasInstance.width) {
      obj.left = Math.min(obj.left, canvasInstance.width - objBound.width + obj.left - objBound.left);
    }
    // Bottom boundary
    if (objBound.top + objBound.height > canvasInstance.height) {
      obj.top = Math.min(obj.top, canvasInstance.height - objBound.height + obj.top - objBound.top);
    }

    obj.setCoords();
  };

  const handleStyleChange = (styleId) => {
    const style = shirtStyles.find(s => s.id === styleId);
    if (style) {
      setSelectedStyle(styleId);
      setTshirtImage(style.tshirtImage);
    }
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (uploadedImages.length + files.length > 8) {
      toast({ title: 'Maximum 8 images allowed', variant: 'destructive' });
      return;
    }

    for (const file of files) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('remove_background', !keepOriginal);

      try {
        setIsRemovingBg(true);
        const response = await axios.post(`${API}/upload-image`, formData);
        setUploadedImages(prev => [...prev, response.data.url]);
        toast({ title: 'Image uploaded successfully!' });
      } catch (error) {
        console.error('Upload error:', error);
        toast({ title: 'Failed to upload image', variant: 'destructive' });
      } finally {
        setIsRemovingBg(false);
      }
    }
  };

  const addImageToCanvas = (imageUrl) => {
    if (!canvas) return;
    FabricImage.fromURL(imageUrl, { crossOrigin: 'anonymous' }).then((img) => {
      // Scale image to fit within canvas while maintaining aspect ratio
      const maxSize = Math.min(PRINT_AREA_WIDTH * 0.4, PRINT_AREA_HEIGHT * 0.4);
      const scale = Math.min(maxSize / img.width, maxSize / img.height);
      
      img.set({
        left: canvas.width / 2,
        top: canvas.height / 2,
        scaleX: scale,
        scaleY: scale,
        originX: 'center',
        originY: 'center'
      });
      canvas.add(img);
      canvas.setActiveObject(img);
      restrictToCanvas(img, canvas);
      canvas.renderAll();
    });
  };

  const generateAIImage = async () => {
    if (!aiPrompt.trim()) {
      toast({ title: 'Please enter a prompt', variant: 'destructive' });
      return;
    }

    setIsGenerating(true);
    try {
      const response = await axios.post(`${API}/generate-image`, { prompt: aiPrompt });
      setGeneratedImages(prev => [...prev, response.data.image_url]);
      toast({ title: 'Image generated successfully!' });
      setAiPrompt('');
    } catch (error) {
      toast({ title: 'Failed to generate image', variant: 'destructive' });
    } finally {
      setIsGenerating(false);
    }
  };

  const addTextToCanvas = (text, options = {}) => {
    if (!canvas || !text.trim()) return;

    const fabricText = new FabricText(text, {
      left: canvas.width / 2,
      top: options.top || canvas.height / 2,
      fill: options.fill || textColor,
      fontSize: options.fontSize || mainTextSize,
      originX: 'center',
      originY: 'center',
      fontWeight: 'bold'
    });

    canvas.add(fabricText);
    canvas.setActiveObject(fabricText);
    restrictToCanvas(fabricText, canvas);
    canvas.renderAll();
  };

  const generateStylizedText = async () => {
    if (!stylizedText.trim()) {
      toast({ title: 'Please enter text', variant: 'destructive' });
      return;
    }

    if (!selectedTextStyle) {
      toast({ title: 'Please select a text style', variant: 'destructive' });
      return;
    }

    setIsGeneratingText(true);
    try {
      const response = await axios.post(`${API}/generate-stylized-text`, {
        text: stylizedText,
        style: selectedTextStyle
      });
      addImageToCanvas(response.data.image_url);
      toast({ title: 'Stylized text generated!' });
      setStylizedText('');
    } catch (error) {
      toast({ title: 'Failed to generate text', variant: 'destructive' });
    } finally {
      setIsGeneratingText(false);
    }
  };

  const addBackgroundToCanvas = (bg) => {
    if (!canvas) return;
    FabricImage.fromURL(bg.full, { crossOrigin: 'anonymous' }).then((img) => {
      const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
      img.set({
        left: canvas.width / 2,
        top: canvas.height / 2,
        scaleX: scale,
        scaleY: scale,
        originX: 'center',
        originY: 'center'
      });
      canvas.add(img);
      canvas.sendToBack(img);
      canvas.renderAll();
    });
  };

  const manipulateObject = (action) => {
    if (!canvas) return;
    const activeObject = canvas.getActiveObject();
    if (!activeObject) return;

    switch (action) {
      case 'flipH':
        activeObject.set('flipX', !activeObject.flipX);
        break;
      case 'flipV':
        activeObject.set('flipY', !activeObject.flipY);
        break;
      case 'rotateLeft':
        activeObject.rotate(activeObject.angle - 15);
        break;
      case 'rotateRight':
        activeObject.rotate(activeObject.angle + 15);
        break;
      case 'left':
        activeObject.set('left', activeObject.left - 10);
        break;
      case 'right':
        activeObject.set('left', activeObject.left + 10);
        break;
      case 'up':
        activeObject.set('top', activeObject.top - 10);
        break;
      case 'down':
        activeObject.set('top', activeObject.top + 10);
        break;
      case 'bigger':
        activeObject.scale(activeObject.scaleX * 1.1);
        break;
      case 'smaller':
        activeObject.scale(activeObject.scaleX * 0.9);
        break;
      case 'forward':
        canvas.bringForward(activeObject);
        break;
      case 'backward':
        canvas.sendBackwards(activeObject);
        break;
      case 'delete':
        canvas.remove(activeObject);
        canvas.renderAll();
        return;
    }
    
    restrictToCanvas(activeObject, canvas);
    canvas.renderAll();
  };

  const clearDesign = () => {
    if (!canvas) return;
    canvas.clear();
    canvas.backgroundColor = 'transparent';
    canvas.renderAll();
    setUploadedImages([]);
    setGeneratedImages([]);
    toast({ title: 'Design cleared' });
  };

  const handleSizeToggle = (type, size) => {
    setSelectedSizes(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        [size]: !prev[type][size]
      }
    }));
  };

  const handleAddToCart = async () => {
    const selectedCount = Object.values(selectedSizes.adult).filter(Boolean).length +
                         Object.values(selectedSizes.kids).filter(Boolean).length;
    
    if (selectedCount === 0) {
      toast({ title: 'Please select at least one size', variant: 'destructive' });
      return;
    }

    try {
      await axios.post(`${API}/cart/add`, {
        design_preview: canvas.toDataURL(),
        canvas_json: JSON.stringify(canvas.toJSON()),
        style: selectedStyle,
        sizes: selectedSizes,
        price: 49.95
      });
      toast({ title: 'Added to cart!', description: `${selectedCount} item(s) added` });
      setShowSizeModal(false);
    } catch (error) {
      toast({ title: 'Failed to add to cart', variant: 'destructive' });
    }
  };

  return (
    <div style={{ backgroundColor: '#fff', minHeight: '100vh', fontFamily: 'Arial, sans-serif' }}>
      {/* Header */}
      <div style={{ 
        backgroundColor: '#000', 
        color: '#fff', 
        padding: '15px 0',
        borderBottom: '1px solid #ddd'
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ 
              fontSize: '28px', 
              fontWeight: 'bold',
              margin: 0,
              letterSpacing: '1px'
            }}>ZERO CUSTOMS</h1>
            <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#aaa' }}>Custom Vintage Tee & Crew (Unisex)</p>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button style={{ 
              backgroundColor: '#4CAF50', 
              color: '#fff', 
              border: 'none', 
              padding: '8px 16px', 
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px'
            }}>SHIPS IN 48HRS</button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: '1400px', margin: '30px auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', padding: '0 20px' }}>
        {/* LEFT: Canvas & Tools */}
        <div>
          {/* T-Shirt Preview Container */}
          <div style={{ 
            backgroundColor: '#f5f5f5', 
            padding: '20px', 
            borderRadius: '8px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '550px',
            position: 'relative'
          }}>
            {/* T-Shirt Background Image */}
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <img 
                src={tshirtImage} 
                alt="T-shirt mockup" 
                style={{ 
                  maxWidth: '100%',
                  height: 'auto',
                  display: 'block'
                }}
                crossOrigin="anonymous"
              />
              {/* Canvas overlay - centered on chest area of t-shirt */}
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'all'
              }}>
                {/* Mask outline - shows print area boundary */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: PRINT_AREA_WIDTH + 'px',
                  height: PRINT_AREA_HEIGHT + 'px',
                  border: '2px dashed rgba(0, 0, 0, 0.2)',
                  pointerEvents: 'none',
                  zIndex: 1
                }} />
                <canvas ref={canvasRef} style={{ display: 'block', position: 'relative', zIndex: 2 }} />
              </div>
            </div>
          </div>

          {/* Manipulation Tools */}
          <div style={{ marginTop: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
              <button onClick={() => manipulateObject('flipH')} style={toolButtonStyle} title="Flip Horizontal">
                <FlipHorizontal size={18} />
              </button>
              <button onClick={() => manipulateObject('left')} style={toolButtonStyle} title="Left">
                ←
              </button>
              <button onClick={() => manipulateObject('up')} style={toolButtonStyle} title="Up">
                ↑
              </button>
              <button onClick={() => manipulateObject('bigger')} style={toolButtonStyle} title="Bigger">
                <ZoomIn size={18} />
              </button>
              <button onClick={() => manipulateObject('rotateRight')} style={toolButtonStyle} title="Rotate Right">
                <RotateCw size={18} />
              </button>
              <button onClick={() => manipulateObject('forward')} style={toolButtonStyle} title="Forward">
                ▲
              </button>
              <button onClick={() => manipulateObject('delete')} style={toolButtonStyle} title="Delete">
                <Trash2 size={18} />
              </button>

              <button onClick={() => manipulateObject('flipV')} style={toolButtonStyle} title="Flip Vertical">
                <FlipVertical size={18} />
              </button>
              <button onClick={() => manipulateObject('right')} style={toolButtonStyle} title="Right">
                →
              </button>
              <button onClick={() => manipulateObject('down')} style={toolButtonStyle} title="Down">
                ↓
              </button>
              <button onClick={() => manipulateObject('smaller')} style={toolButtonStyle} title="Smaller">
                <ZoomOut size={18} />
              </button>
              <button onClick={() => manipulateObject('rotateLeft')} style={toolButtonStyle} title="Rotate Left">
                <RotateCcw size={18} />
              </button>
              <button onClick={() => manipulateObject('backward')} style={toolButtonStyle} title="Backward">
                ▼
              </button>
              <button onClick={clearDesign} style={toolButtonStyle} title="Clear All">
                ×
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Controls Panel */}
        <div style={{ 
          maxHeight: '800px', 
          overflowY: 'auto',
          paddingRight: '10px'
        }}>
          {/* Price */}
          <div style={{ marginBottom: '20px', textAlign: 'right' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
              <span style={{ textDecoration: 'line-through', color: '#999', fontSize: '18px' }}>$59.95</span>
              {' '}
              <span style={{ color: '#e74c3c' }}>$49.95</span>
            </div>
          </div>

          {/* Style Selection */}
          <div style={sectionStyle}>
            <h3 style={headingStyle}>STYLE: {selectedStyle === 'black' ? 'VINTAGE WASH BLACK T-SHIRT' : 'VINTAGE WASH GREEN T-SHIRT'}</h3>
            <div style={{ backgroundColor: '#e8f5e9', padding: '15px', borderRadius: '8px' }}>
              <h4 style={{ margin: '0 0 15px 0', fontSize: '16px', fontWeight: 'bold' }}>CHOOSE YOUR STYLE</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                {shirtStyles.map(style => (
                  <button
                    key={style.id}
                    onClick={() => handleStyleChange(style.id)}
                    style={{
                      padding: '8px',
                      border: selectedStyle === style.id ? '3px solid #000' : '2px solid #ddd',
                      borderRadius: '8px',
                      backgroundColor: '#fff',
                      cursor: 'pointer'
                    }}
                  >
                    <img src={style.image} alt={style.name} style={{ width: '100%', height: 'auto' }} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Upload Images */}
          <div style={sectionStyle}>
            <div style={{ backgroundColor: '#e0f7fa', padding: '15px', borderRadius: '8px' }}>
              <h4 style={{ margin: '0 0 10px 0', fontSize: '16px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Upload size={20} />
                UPLOAD YOUR IMAGES
              </h4>
              <p style={{ fontSize: '12px', color: '#666', margin: '0 0 10px 0' }}>
                (Allowed image types: JPG, PNG, WEBP, HEIC)
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px' }}>
                <input
                  type="checkbox"
                  id="keepOriginal"
                  checked={keepOriginal}
                  onChange={(e) => setKeepOriginal(e.target.checked)}
                />
                <label htmlFor="keepOriginal" style={{ fontSize: '13px' }}>Do not remove background. (Keep Original)</label>
              </div>

              {/* Image Style Filters */}
              <div style={{ display: 'flex', gap: '10px', marginBottom: '15px', flexWrap: 'wrap' }}>
                {imageStyles.map(style => (
                  <label key={style.id} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px' }}>
                    <input
                      type="radio"
                      name="imageStyle"
                      value={style.id}
                      checked={selectedImageStyle === style.id}
                      onChange={() => setSelectedImageStyle(style.id)}
                    />
                    {style.name}
                  </label>
                ))}
              </div>

              {/* Upload Area */}
              <label style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px dashed #00bcd4',
                borderRadius: '8px',
                padding: '30px',
                cursor: 'pointer',
                backgroundColor: '#fff',
                marginBottom: '15px'
              }}>
                {isRemovingBg ? (
                  <Loader2 className="animate-spin" size={40} />
                ) : (
                  <>
                    <Upload size={40} color="#00bcd4" />
                    <span style={{ marginTop: '10px', fontSize: '14px', fontWeight: 'bold' }}>Upload Photo</span>
                  </>
                )}
                <input
                  type="file"
                  style={{ display: 'none' }}
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  disabled={isRemovingBg || uploadedImages.length >= 8}
                />
              </label>

              {/* Uploaded Images */}
              {uploadedImages.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                  {uploadedImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => addImageToCanvas(img)}
                      style={{
                        border: '2px solid #ddd',
                        borderRadius: '8px',
                        padding: '5px',
                        backgroundColor: '#fff',
                        cursor: 'pointer'
                      }}
                    >
                      <img src={img} alt="Uploaded" style={{ width: '100%', height: 'auto', borderRadius: '4px' }} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* AI Image Generation */}
          <div style={sectionStyle}>
            <div style={{ backgroundColor: '#e3f2fd', padding: '15px', borderRadius: '8px' }}>
              <h4 style={{ margin: '0 0 10px 0', fontSize: '16px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Wand2 size={20} />
                GENERATE YOUR IMAGES WITH AI
              </h4>
              <p style={{ fontSize: '12px', color: '#666', margin: '0 0 10px 0' }}>
                Prompt Example: A basketball on fire flying through the air
              </p>

              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Begin typing to generate an image"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  minHeight: '80px',
                  fontSize: '13px',
                  marginBottom: '10px'
                }}
              />

              <button
                onClick={generateAIImage}
                disabled={isGenerating}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#000',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                {isGenerating ? 'Generating...' : 'Generate'}
              </button>

              {/* Generated Images */}
              {generatedImages.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginTop: '15px' }}>
                  {generatedImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => addImageToCanvas(img)}
                      style={{
                        border: '2px solid #ddd',
                        borderRadius: '8px',
                        padding: '5px',
                        backgroundColor: '#fff',
                        cursor: 'pointer'
                      }}
                    >
                      <img src={img} alt="Generated" style={{ width: '100%', height: 'auto', borderRadius: '4px' }} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Classic Text */}
          <div style={sectionStyle}>
            <div style={{ backgroundColor: '#f3e5f5', padding: '15px', borderRadius: '8px' }}>
              <h4 style={{ margin: '0 0 15px 0', fontSize: '16px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Type size={20} />
                ADD CLASSIC TEXT
              </h4>

              {/* Main Text */}
              <div style={{ marginBottom: '15px' }}>
                <label style={{ fontSize: '13px', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Main Text</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    value={mainText}
                    onChange={(e) => setMainText(e.target.value)}
                    placeholder="Add your main text"
                    maxLength={20}
                    style={{ flex: 1, padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px' }}
                  />
                  <Dialog>
                    <DialogTrigger asChild>
                      <button style={{
                        width: '40px',
                        height: '40px',
                        border: '2px solid #ddd',
                        borderRadius: '4px',
                        backgroundColor: textColor,
                        cursor: 'pointer'
                      }} />
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Pick a color</DialogTitle>
                      </DialogHeader>
                      <HexColorPicker color={textColor} onChange={setTextColor} />
                    </DialogContent>
                  </Dialog>
                </div>
                <input
                  type="range"
                  min="12"
                  max="120"
                  value={mainTextSize}
                  onChange={(e) => setMainTextSize(Number(e.target.value))}
                  style={{ width: '100%', marginTop: '8px' }}
                />
                <div style={{ textAlign: 'right', fontSize: '12px', color: '#666' }}>{mainTextSize}px</div>
              </div>

              {/* Secondary Text */}
              <div style={{ marginBottom: '15px' }}>
                <label style={{ fontSize: '13px', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Secondary Text</label>
                <input
                  type="text"
                  value={secondaryText}
                  onChange={(e) => setSecondaryText(e.target.value)}
                  placeholder="Add your secondary text"
                  maxLength={20}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px' }}
                />
              </div>

              {/* Bottom Text */}
              <div style={{ marginBottom: '15px' }}>
                <label style={{ fontSize: '13px', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Bottom Text</label>
                <input
                  type="text"
                  value={bottomText}
                  onChange={(e) => setBottomText(e.target.value)}
                  placeholder="Add your bottom text"
                  maxLength={20}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px' }}
                />
              </div>

              <button
                onClick={() => {
                  if (mainText) addTextToCanvas(mainText);
                  if (secondaryText) addTextToCanvas(secondaryText, { top: canvas?.height / 2 + 60 });
                  if (bottomText) addTextToCanvas(bottomText, { top: canvas?.height - 80 });
                }}
                style={{
                  width: '100%',
                  padding: '10px',
                  backgroundColor: '#9c27b0',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                Add Text to Design
              </button>
            </div>
          </div>

          {/* Stylized Text */}
          <div style={sectionStyle}>
            <div style={{ backgroundColor: '#fff3e0', padding: '15px', borderRadius: '8px' }}>
              <h4 style={{ margin: '0 0 10px 0', fontSize: '16px', fontWeight: 'bold' }}>ADD STYLISED TEXT</h4>
              <p style={{ fontSize: '12px', color: '#666', margin: '0 0 15px 0' }}>Pick from our curated fonts list.</p>

              {/* Text Style Grid */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(4, 1fr)', 
                gap: '10px', 
                marginBottom: '15px',
                maxHeight: '400px',
                overflowY: 'auto',
                padding: '5px'
              }}>
                {textStyles.map(style => (
                  <button
                    key={style.id}
                    onClick={() => setSelectedTextStyle(style.id)}
                    style={{
                      border: selectedTextStyle === style.id ? '3px solid #ff9800' : '2px solid #ddd',
                      borderRadius: '8px',
                      padding: '8px',
                      backgroundColor: '#000',
                      cursor: 'pointer',
                      aspectRatio: '1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden'
                    }}
                  >
                    <img 
                      src={`/text_styles/${style.file}`} 
                      alt={style.name} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={stylizedText}
                onChange={(e) => setStylizedText(e.target.value)}
                placeholder="Type your text here"
                maxLength={20}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '13px',
                  marginBottom: '10px'
                }}
              />

              <button
                onClick={generateStylizedText}
                disabled={isGeneratingText}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#000',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                {isGeneratingText ? 'Generating...' : 'Generate'}
              </button>
            </div>
          </div>

          {/* Valentine's Day */}
          <div style={sectionStyle}>
            <div style={{ backgroundColor: '#fce4ec', padding: '15px', borderRadius: '8px' }}>
              <h4 style={{ margin: '0 0 10px 0', fontSize: '16px', fontWeight: 'bold' }}>
                VALENTINE'S DAY <span style={{ backgroundColor: '#e91e63', color: '#fff', padding: '2px 8px', borderRadius: '12px', fontSize: '10px' }}>LIMITED EDITION</span>
              </h4>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                <button
                  onClick={() => setSelectedValentine('none')}
                  style={{
                    padding: '20px 10px',
                    border: selectedValentine === 'none' ? '3px solid #e91e63' : '2px solid #ddd',
                    borderRadius: '8px',
                    backgroundColor: '#000',
                    color: '#fff',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}
                >
                  NONE
                </button>
                {valentines.map(v => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedValentine(v.id)}
                    style={{
                      padding: '10px',
                      border: selectedValentine === v.id ? '3px solid #e91e63' : '2px solid #ddd',
                      borderRadius: '8px',
                      backgroundColor: '#fff',
                      cursor: 'pointer',
                      fontSize: '11px',
                      fontWeight: 'bold'
                    }}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Add More Stuff */}
          <div style={sectionStyle}>
            <div style={{ backgroundColor: '#f5f5f5', padding: '15px', borderRadius: '8px' }}>
              <h4 style={{ margin: '0 0 15px 0', fontSize: '16px', fontWeight: 'bold' }}>ADD MORE STUFF!</h4>

              {/* Background Images */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontSize: '13px', fontWeight: 'bold', display: 'block', marginBottom: '10px' }}>Background Image</label>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(6, 1fr)', 
                  gap: '8px',
                  maxHeight: '200px',
                  overflowY: 'auto',
                  padding: '5px'
                }}>
                  {backgrounds.map(bg => (
                    <button
                      key={bg.id}
                      onClick={() => addBackgroundToCanvas(bg)}
                      style={{
                        border: selectedBackground === bg.id ? '3px solid #4CAF50' : '2px solid #ddd',
                        borderRadius: '4px',
                        padding: '4px',
                        backgroundColor: '#fff',
                        cursor: 'pointer',
                        aspectRatio: '1'
                      }}
                    >
                      <img src={bg.thumb} alt="Background" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '2px' }} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Decorative Elements */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Hearts</label>
                  <select 
                    value={selectedHearts} 
                    onChange={(e) => setSelectedHearts(e.target.value)}
                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px' }}
                  >
                    <option value="none">No Hearts</option>
                    <option value="v1">Hearts V1</option>
                    <option value="v2">Hearts V2</option>
                    <option value="v3">Hearts V3</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Flames</label>
                  <select 
                    value={selectedFlames} 
                    onChange={(e) => setSelectedFlames(e.target.value)}
                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px' }}
                  >
                    <option value="none">No Flames</option>
                    <option value="v1">Flames V1</option>
                    <option value="v2">Flames V2</option>
                    <option value="v3">Flames V3</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Stars</label>
                  <select 
                    value={selectedStars} 
                    onChange={(e) => setSelectedStars(e.target.value)}
                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px' }}
                  >
                    <option value="none">No Stars</option>
                    <option value="v1">Stars V1</option>
                    <option value="v2">Stars V2</option>
                    <option value="v3">Stars V3</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Lightning</label>
                  <select 
                    value={selectedLightning} 
                    onChange={(e) => setSelectedLightning(e.target.value)}
                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px' }}
                  >
                    <option value="none">No Lightning</option>
                    <option value="v1">Lightning V1</option>
                    <option value="v2">Lightning V2</option>
                    <option value="v3">Lightning V3</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Choose Size Button */}
          <button
            onClick={() => setShowSizeModal(true)}
            style={{
              width: '100%',
              padding: '20px',
              backgroundColor: '#2196F3',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '20px',
              fontWeight: 'bold',
              cursor: 'pointer',
              marginTop: '20px',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
            }}
          >
            Choose Your Size
          </button>
        </div>
      </div>

      {/* Size Selection Modal */}
      {showSizeModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: '#fff',
            borderRadius: '8px',
            padding: '30px',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '80vh',
            overflowY: 'auto'
          }}>
            <h2 style={{ margin: '0 0 20px 0', fontSize: '24px', fontWeight: 'bold' }}>Choose your sizes</h2>

            {/* Adult Sizes */}
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px' }}>Adult Sizes</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                {adultSizes.map(size => (
                  <button
                    key={size}
                    onClick={() => handleSizeToggle('adult', size)}
                    style={{
                      padding: '15px',
                      border: '2px solid ' + (selectedSizes.adult[size] ? '#4CAF50' : '#ddd'),
                      borderRadius: '8px',
                      backgroundColor: selectedSizes.adult[size] ? '#e8f5e9' : '#fff',
                      cursor: 'pointer',
                      fontSize: '16px',
                      fontWeight: 'bold'
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Kids Sizes */}
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px' }}>Kids Sizes (Only $39.95)</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                {kidsSizes.map(size => (
                  <button
                    key={size}
                    onClick={() => handleSizeToggle('kids', size)}
                    style={{
                      padding: '15px',
                      border: '2px solid ' + (selectedSizes.kids[size] ? '#FF9800' : '#ddd'),
                      borderRadius: '8px',
                      backgroundColor: selectedSizes.kids[size] ? '#fff3e0' : '#fff',
                      cursor: 'pointer',
                      fontSize: '16px',
                      fontWeight: 'bold'
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setShowSizeModal(false)}
                style={{
                  flex: 1,
                  padding: '15px',
                  backgroundColor: '#9e9e9e',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleAddToCart}
                style={{
                  flex: 2,
                  padding: '15px',
                  backgroundColor: '#4CAF50',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                Add to cart
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const toolButtonStyle = {
  padding: '12px',
  border: '1px solid #ddd',
  borderRadius: '4px',
  backgroundColor: '#fff',
  cursor: 'pointer',
  fontSize: '14px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all 0.2s'
};

const sectionStyle = {
  marginBottom: '20px'
};

const headingStyle = {
  fontSize: '16px',
  fontWeight: 'bold',
  marginBottom: '15px',
  textTransform: 'uppercase'
};

export default CustomTeeDesigner;