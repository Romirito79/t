import React, { useState, useEffect, useRef } from 'react';
import { Canvas, FabricImage, FabricText } from 'fabric';
import { HexColorPicker } from 'react-colorful';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Card } from '../components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { toast } from '../hooks/use-toast';
import axios from 'axios';
import { Loader2, Upload, Wand2, Type, Image as ImageIcon, Sparkles, Trash2, Save, ShoppingCart, Palette, Layers } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CustomTeeDesigner = () => {
  const canvasRef = useRef(null);
  const [canvas, setCanvas] = useState(null);
  const [selectedStyle, setSelectedStyle] = useState('black');
  const [uploadedImages, setUploadedImages] = useState([]);
  const [aiPrompt, setAiPrompt] = useState('');
  const [generatedImages, setGeneratedImages] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [mainText, setMainText] = useState('');
  const [secondaryText, setSecondaryText] = useState('');
  const [bottomText, setBottomText] = useState('');
  const [textColor, setTextColor] = useState('#ffffff');
  const [secondaryTextColor, setSecondaryTextColor] = useState('#ffffff');
  const [bottomTextColor, setBottomTextColor] = useState('#ffffff');
  const [selectedBackground, setSelectedBackground] = useState(null);
  const [selectedFont, setSelectedFont] = useState('Arial');
  const [mainTextSize, setMainTextSize] = useState(48);
  const [secondaryTextSize, setSecondaryTextSize] = useState(36);
  const [bottomTextSize, setBottomTextSize] = useState(24);
  const [selectedTextStyle, setSelectedTextStyle] = useState(null);
  const [stylizedText, setStylizedText] = useState('');
  const [isGeneratingText, setIsGeneratingText] = useState(false);
  const [selectedValentine, setSelectedValentine] = useState(null);
  const [selectedHearts, setSelectedHearts] = useState('none');
  const [selectedFlames, setSelectedFlames] = useState('none');
  const [selectedStars, setSelectedStars] = useState('none');
  const [selectedLightning, setSelectedLightning] = useState('none');
  const [selectedRainbow, setSelectedRainbow] = useState('none');
  const [selectedTexture, setSelectedTexture] = useState('none');
  const [selectedSizes, setSelectedSizes] = useState({ adult: {}, kids: {} });
  const [activeTab, setActiveTab] = useState('design');
  const [isRemovingBg, setIsRemovingBg] = useState(false);
  const [keepOriginal, setKeepOriginal] = useState(false);
  const [selectedImageStyle, setSelectedImageStyle] = useState('none');

  const shirtStyles = [
    { id: 'black', name: 'Black Vintage Tee', image: '/vintagetee/artwork/black_icon.webp', bgImage: '/blackfront.jpeg' },
    { id: 'white', name: 'White Vintage Tee', image: '/vintagetee/artwork/white_icon.webp', bgImage: '/vintagetee/artwork/image_white.webp' },
    { id: 'green', name: 'Green Vintage Tee', image: '/vintagetee/artwork/green_tee_icon.webp', bgImage: '/vintagetee/artwork/image_green.webp' },
    { id: 'pink', name: 'Pink Vintage Tee', image: '/vintagetee/artwork/pink_tee_icon.webp', bgImage: '/vintagetee/artwork/image_pink.webp' },
    { id: 'black-crew', name: 'Black Crew Neck', image: '/vintagetee/artwork/black_crew_icon.webp', bgImage: '/vintagetee/artwork/image_black_crew.webp' },
    { id: 'white-crew', name: 'White Marle Crew', image: '/vintagetee/artwork/marle_crew_icon.webp', bgImage: '/vintagetee/artwork/image_marle.webp' }
  ];

  const backgrounds = Array.from({ length: 37 }, (_, i) => ({
    id: i + 1,
    thumb: `/vintagetee/artwork/background_image/${i + 1}.webp`,
    full: `/vintagetee/artwork/background_image/main/${i + 1}.webp`
  }));

  const textStyles = [
    { id: 'silver', name: 'SILVER', thumb: '/images/text_styles_ai/thumbs/85-SILVER_NEW-1767731036.webp' },
    { id: 'roman', name: 'ROMAN', thumb: '/images/text_styles_ai/thumbs/88-ROMAN_RED-1768964581.webp' },
    { id: 'stranger', name: 'RETRO', thumb: '/images/text_styles_ai/thumbs/69-STRANGER_2-1758256342.webp' },
    { id: 'classic', name: 'GOLD', thumb: '/images/text_styles_ai/thumbs/84-CLASSIC_SHINE-1767582674.webp' },
    { id: 'street', name: 'STREET', thumb: '/images/text_styles_ai/thumbs/86-STREET_ART_NEW-1767826459.webp' },
    { id: 'gradient', name: 'GRADIENT', thumb: '/images/text_styles_ai/thumbs/36-WHITE_GRADIENT-1757720084.webp' },
    { id: 'blade', name: 'BLADE', thumb: '/images/text_styles_ai/thumbs/32-BLADE-1757666341.webp' },
    { id: 'thrasher', name: 'BOLD', thumb: '/images/text_styles_ai/thumbs/41-THRASHER-1757722445.webp' },
    { id: 'country', name: 'VINTAGE', thumb: '/images/text_styles_ai/thumbs/48-COUNTRY-1758001889.webp' },
    { id: 'racing', name: 'RACING', thumb: '/images/text_styles_ai/thumbs/56-RACING-1758019123.webp' }
  ];

  const adultSizes = ['S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'];
  const kidsSizes = ['2', '4', '6', '8', '10', '12', '14'];

  useEffect(() => {
    if (canvasRef.current && !canvas) {
      const fabricCanvas = new Canvas(canvasRef.current, {
        width: 500,
        height: 600,
        backgroundColor: '#f5f5f5'
      });
      setCanvas(fabricCanvas);
      loadShirtBackground('black', fabricCanvas);
      
      return () => {
        fabricCanvas.dispose();
      };
    }
  }, [canvas]);

  const loadShirtBackground = (styleId, canvasInstance = canvas) => {
    const style = shirtStyles.find(s => s.id === styleId);
    if (style && canvasInstance) {
      FabricImage.fromURL(style.bgImage, { crossOrigin: 'anonymous' }).then((img) => {
        const scale = Math.min(
          canvasInstance.width / img.width,
          canvasInstance.height / img.height
        ) * 0.95;
        
        img.set({
          selectable: false,
          evented: false,
          scaleX: scale,
          scaleY: scale,
          left: canvasInstance.width / 2,
          top: canvasInstance.height / 2,
          originX: 'center',
          originY: 'center'
        });
        canvasInstance.backgroundImage = img;
        canvasInstance.renderAll();
      });
    }
  };

  const handleStyleChange = (styleId) => {
    setSelectedStyle(styleId);
    loadShirtBackground(styleId);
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
      const scale = Math.min(200 / img.width, 200 / img.height);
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
      console.error('Generation error:', error);
      toast({ title: 'Failed to generate image', description: error.response?.data?.detail || 'Please try again', variant: 'destructive' });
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
      fontFamily: options.fontFamily || selectedFont,
      originX: 'center',
      originY: 'center',
      fontWeight: options.fontWeight || 'bold'
    });

    canvas.add(fabricText);
    canvas.setActiveObject(fabricText);
    canvas.renderAll();
  };

  const generateStylizedText = async () => {
    if (!stylizedText.trim() || !selectedTextStyle) {
      toast({ title: 'Please enter text and select a style', variant: 'destructive' });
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
      console.error('Text generation error:', error);
      toast({ title: 'Failed to generate text', variant: 'destructive' });
    } finally {
      setIsGeneratingText(false);
    }
  };

  const addBackgroundToCanvas = (bg) => {
    if (!canvas) return;
    FabricImage.fromURL(bg.full, { crossOrigin: 'anonymous' }).then((img) => {
      img.set({
        left: canvas.width / 2,
        top: canvas.height / 2,
        scaleX: (canvas.width * 0.7) / img.width,
        scaleY: (canvas.height * 0.7) / img.height,
        originX: 'center',
        originY: 'center'
      });
      canvas.add(img);
      canvas.sendToBack(img);
      canvas.renderAll();
    });
  };

  const deleteSelected = () => {
    if (!canvas) return;
    const activeObjects = canvas.getActiveObjects();
    if (activeObjects.length) {
      activeObjects.forEach(obj => canvas.remove(obj));
      canvas.discardActiveObject();
      canvas.renderAll();
    }
  };

  const clearDesign = () => {
    if (!canvas) return;
    const objects = canvas.getObjects().filter(obj => obj !== canvas.backgroundImage);
    objects.forEach(obj => canvas.remove(obj));
    canvas.renderAll();
    setUploadedImages([]);
    setGeneratedImages([]);
    setMainText('');
    setSecondaryText('');
    setBottomText('');
    toast({ title: 'Design cleared' });
  };

  const saveDesign = async () => {
    if (!canvas) return;
    try {
      const designData = {
        canvas_json: JSON.stringify(canvas.toJSON()),
        style: selectedStyle,
        preview: canvas.toDataURL()
      };
      const response = await axios.post(`${API}/save-design`, designData);
      toast({ title: 'Design saved!', description: `Design code: ${response.data.design_code}` });
    } catch (error) {
      console.error('Save error:', error);
      toast({ title: 'Failed to save design', variant: 'destructive' });
    }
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

  const addToCart = async () => {
    const selectedCount = Object.values(selectedSizes.adult).filter(Boolean).length +
                         Object.values(selectedSizes.kids).filter(Boolean).length;
    
    if (selectedCount === 0) {
      toast({ title: 'Please select at least one size', variant: 'destructive' });
      return;
    }

    try {
      const cartItem = {
        design_preview: canvas.toDataURL(),
        canvas_json: JSON.stringify(canvas.toJSON()),
        style: selectedStyle,
        sizes: selectedSizes,
        price: 49.95
      };
      await axios.post(`${API}/cart/add`, cartItem);
      toast({ title: 'Added to cart!', description: `${selectedCount} item(s) added` });
    } catch (error) {
      console.error('Cart error:', error);
      toast({ title: 'Failed to add to cart', variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0a0a0a' }}>
      {/* Header */}
      <header className="border-b" style={{ backgroundColor: '#111', borderColor: '#222' }}>
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold" style={{ 
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                letterSpacing: '0.5px'
              }}>
                ZERO CUSTOMS
              </h1>
              <p className="text-gray-400 mt-2 text-sm">Design Your Perfect Custom Tee</p>
            </div>
            <div className="flex gap-3">
              <Button onClick={saveDesign} className="bg-purple-600 hover:bg-purple-700 text-white border-0">
                <Save className="w-4 h-4 mr-2" />
                Save
              </Button>
              <Button onClick={clearDesign} variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800">
                <Trash2 className="w-4 h-4 mr-2" />
                Clear
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Design Tools */}
          <div className="lg:col-span-2 space-y-4">
            <Card className="p-6 border-gray-800" style={{ backgroundColor: '#111' }}>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-5 bg-gray-900">
                  <TabsTrigger value="design" className="data-[state=active]:bg-purple-600">Design</TabsTrigger>
                  <TabsTrigger value="upload" className="data-[state=active]:bg-purple-600">Upload</TabsTrigger>
                  <TabsTrigger value="ai" className="data-[state=active]:bg-purple-600">AI Generate</TabsTrigger>
                  <TabsTrigger value="text" className="data-[state=active]:bg-purple-600">Text</TabsTrigger>
                  <TabsTrigger value="extras" className="data-[state=active]:bg-purple-600">Extras</TabsTrigger>
                </TabsList>

                {/* Style Selection */}
                <div className="mt-6">
                  <h3 className="text-lg font-semibold mb-3 text-white flex items-center gap-2">
                    <Palette className="w-5 h-5 text-purple-500" />
                    Choose Your Style
                  </h3>
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                    {shirtStyles.map(style => (
                      <button
                        key={style.id}
                        onClick={() => handleStyleChange(style.id)}
                        className={`p-3 rounded-xl border-2 transition-all hover:scale-105 ${
                          selectedStyle === style.id 
                            ? 'border-purple-500 shadow-lg shadow-purple-500/50' 
                            : 'border-gray-700 hover:border-purple-400'
                        }`}
                        style={{ backgroundColor: '#1a1a1a' }}
                      >
                        <img src={style.image} alt={style.name} className="w-full h-auto rounded" />
                      </button>
                    ))}
                  </div>
                </div>

                <TabsContent value="upload" className="mt-6 space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-white">
                      <Upload className="w-5 h-5 text-purple-500" />
                      Upload Your Images
                    </h3>
                    <p className="text-sm text-gray-400 mb-4">Upload high-quality images. AI will automatically remove backgrounds.</p>
                    
                    <div className="flex items-center gap-3 mb-4">
                      <input
                        type="checkbox"
                        id="keepOriginal"
                        checked={keepOriginal}
                        onChange={(e) => setKeepOriginal(e.target.checked)}
                        className="w-4 h-4 accent-purple-600"
                      />
                      <label htmlFor="keepOriginal" className="text-sm text-gray-300">Keep original (don't remove background)</label>
                    </div>

                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-all" 
                      style={{ borderColor: '#333', backgroundColor: '#1a1a1a' }}
                      onMouseEnter={(e) => e.currentTarget.style.borderColor = '#667eea'}
                      onMouseLeave={(e) => e.currentTarget.style.borderColor = '#333'}>
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        {isRemovingBg ? (
                          <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
                        ) : (
                          <>
                            <ImageIcon className="w-8 h-8 text-gray-500 mb-2" />
                            <p className="text-sm text-gray-400">Click to upload images</p>
                            <p className="text-xs text-gray-500 mt-1">JPG, PNG, WEBP (max 8 images)</p>
                          </>
                        )}
                      </div>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={handleImageUpload}
                        disabled={isRemovingBg || uploadedImages.length >= 8}
                      />
                    </label>

                    {uploadedImages.length > 0 && (
                      <div className="grid grid-cols-4 gap-3 mt-4">
                        {uploadedImages.map((img, idx) => (
                          <button
                            key={idx}
                            onClick={() => addImageToCanvas(img)}
                            className="border-2 rounded-lg p-2 transition-all hover:scale-105"
                            style={{ borderColor: '#333', backgroundColor: '#1a1a1a' }}
                            onMouseEnter={(e) => e.currentTarget.style.borderColor = '#667eea'}
                            onMouseLeave={(e) => e.currentTarget.style.borderColor = '#333'}>
                            <img src={img} alt="Uploaded" className="w-full h-auto rounded" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="ai" className="mt-6 space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-white">
                      <Wand2 className="w-5 h-5 text-purple-500" />
                      AI Image Generator
                    </h3>
                    <p className="text-sm text-gray-400 mb-4">Describe any image and our AI will create it for you!</p>
                    
                    <Textarea
                      placeholder="Example: A fierce dragon breathing fire with purple flames"
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      className="mb-3 bg-gray-900 border-gray-700 text-white"
                      rows={3}
                    />
                    
                    <Button 
                      onClick={generateAIImage} 
                      disabled={isGenerating} 
                      className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white border-0"
                    >
                      {isGenerating ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Generating...</>
                      ) : (
                        <><Sparkles className="w-4 h-4 mr-2" />Generate Image</>
                      )}
                    </Button>

                    {generatedImages.length > 0 && (
                      <div className="grid grid-cols-4 gap-3 mt-4">
                        {generatedImages.map((img, idx) => (
                          <button
                            key={idx}
                            onClick={() => addImageToCanvas(img)}
                            className="border-2 rounded-lg p-2 transition-all hover:scale-105"
                            style={{ borderColor: '#333', backgroundColor: '#1a1a1a' }}
                            onMouseEnter={(e) => e.currentTarget.style.borderColor = '#667eea'}
                            onMouseLeave={(e) => e.currentTarget.style.borderColor = '#333'}>
                            <img src={img} alt="Generated" className="w-full h-auto rounded" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="text" className="mt-6 space-y-6">
                  {/* Classic Text */}
                  <div>
                    <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-white">
                      <Type className="w-5 h-5 text-purple-500" />
                      Add Text
                    </h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-gray-300">Main Text</label>
                        <div className="flex gap-2 mt-1">
                          <Input
                            value={mainText}
                            onChange={(e) => setMainText(e.target.value)}
                            placeholder="Enter main text"
                            maxLength={20}
                            className="bg-gray-900 border-gray-700 text-white"
                          />
                          <Button 
                            onClick={() => addTextToCanvas(mainText, { fontSize: mainTextSize, fill: textColor })}
                            className="bg-purple-600 hover:bg-purple-700"
                          >
                            Add
                          </Button>
                        </div>
                        <div className="flex gap-4 mt-2 items-center">
                          <input
                            type="range"
                            min="12"
                            max="120"
                            value={mainTextSize}
                            onChange={(e) => setMainTextSize(Number(e.target.value))}
                            className="flex-1 accent-purple-600"
                          />
                          <span className="text-sm text-gray-400">{mainTextSize}px</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-400">Color:</span>
                            <Dialog>
                              <DialogTrigger asChild>
                                <button
                                  className="w-8 h-8 rounded border-2 border-gray-700"
                                  style={{ backgroundColor: textColor }}
                                />
                              </DialogTrigger>
                              <DialogContent className="bg-gray-900 border-gray-700">
                                <DialogHeader>
                                  <DialogTitle className="text-white">Pick a color</DialogTitle>
                                </DialogHeader>
                                <HexColorPicker color={textColor} onChange={setTextColor} />
                              </DialogContent>
                            </Dialog>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-medium text-gray-300">Secondary Text</label>
                        <div className="flex gap-2 mt-1">
                          <Input
                            value={secondaryText}
                            onChange={(e) => setSecondaryText(e.target.value)}
                            placeholder="Enter secondary text"
                            maxLength={20}
                            className="bg-gray-900 border-gray-700 text-white"
                          />
                          <Button 
                            onClick={() => addTextToCanvas(secondaryText, { fontSize: secondaryTextSize, fill: secondaryTextColor, top: canvas?.height / 2 + 60 })}
                            className="bg-purple-600 hover:bg-purple-700"
                          >
                            Add
                          </Button>
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-medium text-gray-300">Bottom Text</label>
                        <div className="flex gap-2 mt-1">
                          <Input
                            value={bottomText}
                            onChange={(e) => setBottomText(e.target.value)}
                            placeholder="Enter bottom text"
                            maxLength={20}
                            className="bg-gray-900 border-gray-700 text-white"
                          />
                          <Button 
                            onClick={() => addTextToCanvas(bottomText, { fontSize: bottomTextSize, fill: bottomTextColor, top: canvas?.height - 80 })}
                            className="bg-purple-600 hover:bg-purple-700"
                          >
                            Add
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Stylized Text */}
                  <div className="border-t border-gray-800 pt-6">
                    <h3 className="text-lg font-semibold mb-3 text-white">AI Stylized Text</h3>
                    <p className="text-sm text-gray-400 mb-4">Choose a style and let AI create stunning text graphics</p>
                    
                    <div className="grid grid-cols-5 gap-2 mb-4 max-h-64 overflow-y-auto p-1">
                      {textStyles.map(style => (
                        <button
                          key={style.id}
                          onClick={() => setSelectedTextStyle(style.id)}
                          className={`p-2 rounded border-2 transition-all hover:scale-105 ${
                            selectedTextStyle === style.id ? 'border-purple-500 shadow-lg' : 'border-gray-700'
                          }`}
                          style={{ backgroundColor: '#1a1a1a' }}
                        >
                          <img src={style.thumb} alt={style.name} className="w-full h-auto rounded" />
                          <p className="text-xs text-gray-400 mt-1">{style.name}</p>
                        </button>
                      ))}
                    </div>

                    <Input
                      value={stylizedText}
                      onChange={(e) => setStylizedText(e.target.value)}
                      placeholder="Enter text to stylize"
                      maxLength={20}
                      className="mb-3 bg-gray-900 border-gray-700 text-white"
                    />

                    <Button
                      onClick={generateStylizedText}
                      disabled={isGeneratingText}
                      className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
                    >
                      {isGeneratingText ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Generating...</>
                      ) : (
                        <>Generate Stylized Text</>
                      )}
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="extras" className="mt-6 space-y-6">
                  {/* Backgrounds */}
                  <div>
                    <h3 className="text-lg font-semibold mb-3 text-white flex items-center gap-2">
                      <Layers className="w-5 h-5 text-purple-500" />
                      Background Images
                    </h3>
                    <div className="grid grid-cols-6 gap-2 max-h-64 overflow-y-auto p-1">
                      {backgrounds.map(bg => (
                        <button
                          key={bg.id}
                          onClick={() => addBackgroundToCanvas(bg)}
                          className="border-2 rounded transition-all hover:scale-105"
                          style={{ borderColor: '#333' }}
                          onMouseEnter={(e) => e.currentTarget.style.borderColor = '#667eea'}
                          onMouseLeave={(e) => e.currentTarget.style.borderColor = '#333'}>
                          <img src={bg.thumb} alt={`Background ${bg.id}`} className="w-full h-auto rounded" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Decorative Elements */}
                  <div className="border-t border-gray-800 pt-6">
                    <h3 className="text-lg font-semibold mb-3 text-white">Decorative Elements</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-300">Hearts</label>
                        <select
                          value={selectedHearts}
                          onChange={(e) => setSelectedHearts(e.target.value)}
                          className="w-full mt-1 border rounded px-3 py-2 bg-gray-900 border-gray-700 text-white"
                        >
                          <option value="none">No Hearts</option>
                          <option value="v1">Hearts V1</option>
                          <option value="v2">Hearts V2</option>
                          <option value="v3">Hearts V3</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-300">Flames</label>
                        <select
                          value={selectedFlames}
                          onChange={(e) => setSelectedFlames(e.target.value)}
                          className="w-full mt-1 border rounded px-3 py-2 bg-gray-900 border-gray-700 text-white"
                        >
                          <option value="none">No Flames</option>
                          <option value="v1">Flames V1</option>
                          <option value="v2">Flames V2</option>
                          <option value="v3">Flames V3</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-300">Stars</label>
                        <select
                          value={selectedStars}
                          onChange={(e) => setSelectedStars(e.target.value)}
                          className="w-full mt-1 border rounded px-3 py-2 bg-gray-900 border-gray-700 text-white"
                        >
                          <option value="none">No Stars</option>
                          <option value="v1">Stars V1</option>
                          <option value="v2">Stars V2</option>
                          <option value="v3">Stars V3</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-300">Lightning</label>
                        <select
                          value={selectedLightning}
                          onChange={(e) => setSelectedLightning(e.target.value)}
                          className="w-full mt-1 border rounded px-3 py-2 bg-gray-900 border-gray-700 text-white"
                        >
                          <option value="none">No Lightning</option>
                          <option value="v1">Lightning V1</option>
                          <option value="v2">Lightning V2</option>
                          <option value="v3">Lightning V3</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </Card>
          </div>

          {/* Right Panel - Canvas & Sizes */}
          <div className="space-y-4">
            {/* Canvas Preview */}
            <Card className="p-6 border-gray-800" style={{ backgroundColor: '#111' }}>
              <h3 className="text-lg font-semibold mb-4 text-white">Design Preview</h3>
              <div className="rounded-lg p-4 flex items-center justify-center" style={{ backgroundColor: '#1a1a1a' }}>
                <canvas ref={canvasRef} className="shadow-2xl rounded" />
              </div>
              <div className="mt-4 flex gap-2">
                <Button onClick={deleteSelected} variant="destructive" className="flex-1 bg-red-600 hover:bg-red-700">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Selected
                </Button>
              </div>
            </Card>

            {/* Size Selection */}
            <Card className="p-6 border-gray-800" style={{ backgroundColor: '#111' }}>
              <h3 className="text-lg font-semibold mb-4 text-white">Select Sizes</h3>
              
              <div className="mb-4">
                <h4 className="font-medium mb-2 text-gray-300">Adult Sizes</h4>
                <div className="grid grid-cols-4 gap-2">
                  {adultSizes.map(size => (
                    <button
                      key={size}
                      onClick={() => handleSizeToggle('adult', size)}
                      className={`py-2 px-3 rounded-lg border-2 transition-all font-medium ${
                        selectedSizes.adult[size]
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'border-gray-700 text-gray-300 hover:border-purple-500'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2 text-gray-300">Kids Sizes <span className="text-green-500 text-xs">(Only $39.95)</span></h4>
                <div className="grid grid-cols-4 gap-2">
                  {kidsSizes.map(size => (
                    <button
                      key={size}
                      onClick={() => handleSizeToggle('kids', size)}
                      className={`py-2 px-3 rounded-lg border-2 transition-all font-medium ${
                        selectedSizes.kids[size]
                          ? 'bg-green-600 text-white border-green-600'
                          : 'border-gray-700 text-gray-300 hover:border-green-500'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-800">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-lg font-semibold text-gray-300">Price:</span>
                  <span className="text-3xl font-bold" style={{ 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>$49.95</span>
                </div>
                <Button onClick={addToCart} className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white" size="lg">
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Add to Cart
                </Button>
                <p className="text-xs text-gray-500 text-center mt-2">Ships in 48 hours</p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomTeeDesigner;