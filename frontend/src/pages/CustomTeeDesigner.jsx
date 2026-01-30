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
import { Loader2, Upload, Wand2, Type, Image as ImageIcon, Sparkles, Trash2, Save, ShoppingCart } from 'lucide-react';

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
    { id: 'black', name: 'Vintage Wash Black T-shirt', image: '/vintagetee/artwork/black_icon.webp', bgImage: '/vintagetee/artwork/image_black.webp' },
    { id: 'white', name: 'Vintage White T-shirt', image: '/vintagetee/artwork/white_icon.webp', bgImage: '/vintagetee/artwork/image_white.webp' },
    { id: 'green', name: 'Vintage Green T-shirt', image: '/vintagetee/artwork/green_tee_icon.webp', bgImage: '/vintagetee/artwork/image_green.webp' },
    { id: 'pink', name: 'Vintage Pink T-shirt', image: '/vintagetee/artwork/pink_tee_icon.webp', bgImage: '/vintagetee/artwork/image_pink.webp' },
    { id: 'black-crew', name: 'Vintage Wash Black Crew', image: '/vintagetee/artwork/black_crew_icon.webp', bgImage: '/vintagetee/artwork/image_black_crew.webp' },
    { id: 'white-crew', name: 'Vintage White Marle Crew', image: '/vintagetee/artwork/marle_crew_icon.webp', bgImage: '/vintagetee/artwork/image_marle_crew.webp' }
  ];

  const backgrounds = Array.from({ length: 37 }, (_, i) => ({
    id: i + 1,
    thumb: `/vintagetee/artwork/background_image/${i + 1}.webp`,
    full: `/vintagetee/artwork/background_image/main/${i + 1}.webp`
  }));

  const textStyles = [
    { id: 'silver', name: 'SILVER NEW', thumb: '/images/text_styles_ai/thumbs/85-SILVER_NEW-1767731036.webp' },
    { id: 'roman', name: 'ROMAN RED', thumb: '/images/text_styles_ai/thumbs/88-ROMAN_RED-1768964581.webp' },
    { id: 'stranger', name: 'STRANGER 2', thumb: '/images/text_styles_ai/thumbs/69-STRANGER_2-1758256342.webp' },
    { id: 'classic', name: 'CLASSIC SHINE', thumb: '/images/text_styles_ai/thumbs/84-CLASSIC_SHINE-1767582674.webp' },
    { id: 'street', name: 'STREET ART', thumb: '/images/text_styles_ai/thumbs/86-STREET_ART_NEW-1767826459.webp' },
    { id: 'gradient', name: 'WHITE GRADIENT', thumb: '/images/text_styles_ai/thumbs/36-WHITE_GRADIENT-1757720084.webp' },
    { id: 'blue-white', name: 'BLUE AND WHITE', thumb: '/images/text_styles_ai/thumbs/81-BLUE_AND_WHITE-1767567877.webp' },
    { id: 'blade', name: 'BLADE', thumb: '/images/text_styles_ai/thumbs/32-BLADE-1757666341.webp' },
    { id: 'thrasher', name: 'THRASHER', thumb: '/images/text_styles_ai/thumbs/41-THRASHER-1757722445.webp' },
    { id: 'country', name: 'COUNTRY', thumb: '/images/text_styles_ai/thumbs/48-COUNTRY-1758001889.webp' }
  ];

  const valentines = [
    { id: 'boyfriend', thumb: '/vintagetee/artwork/valentines/boyfriend_thumb.webp', full: '/vintagetee/artwork/valentines/boyfriend.webp' },
    { id: 'girlfriend', thumb: '/vintagetee/artwork/valentines/girlfriend_thumb.webp', full: '/vintagetee/artwork/valentines/girlfriend.webp' },
    { id: 'husband', thumb: '/vintagetee/artwork/valentines/hot_husband_thumb.webp', full: '/vintagetee/artwork/valentines/hot_husband.webp' },
    { id: 'wife', thumb: '/vintagetee/artwork/valentines/hot_wife_thumb.webp', full: '/vintagetee/artwork/valentines/hot_wife.webp' }
  ];

  const adultSizes = ['S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'];
  const kidsSizes = ['2', '4', '6', '8', '10', '12', '14'];

  useEffect(() => {
    if (canvasRef.current && !canvas) {
      const fabricCanvas = new Canvas(canvasRef.current, {
        width: 400,
        height: 500,
        backgroundColor: 'transparent'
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
        img.set({
          selectable: false,
          evented: false,
          scaleX: canvasInstance.width / img.width,
          scaleY: canvasInstance.height / img.height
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
      img.set({
        left: canvas.width / 2,
        top: canvas.height / 2,
        scaleX: 0.5,
        scaleY: 0.5,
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
        scaleX: (canvas.width * 0.8) / img.width,
        scaleY: (canvas.height * 0.8) / img.height,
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Custom Vintage Tee Designer</h1>
            <p className="text-sm text-gray-600 mt-1">Create your own unique design</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={saveDesign} variant="outline">
              <Save className="w-4 h-4 mr-2" />
              Save Design
            </Button>
            <Button onClick={clearDesign} variant="outline">
              <Trash2 className="w-4 h-4 mr-2" />
              Clear
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Design Tools */}
          <div className="lg:col-span-2 space-y-4">
            <Card className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="design">Design</TabsTrigger>
                  <TabsTrigger value="upload">Upload</TabsTrigger>
                  <TabsTrigger value="ai">AI Images</TabsTrigger>
                  <TabsTrigger value="text">Text</TabsTrigger>
                  <TabsTrigger value="extras">Extras</TabsTrigger>
                </TabsList>

                {/* Style Selection */}
                <div className="mt-6">
                  <h3 className="text-lg font-semibold mb-3">Choose Your Style</h3>
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                    {shirtStyles.map(style => (
                      <button
                        key={style.id}
                        onClick={() => handleStyleChange(style.id)}
                        className={`p-2 rounded-lg border-2 transition-all hover:scale-105 ${
                          selectedStyle === style.id ? 'border-blue-500 shadow-lg' : 'border-gray-200'
                        }`}
                      >
                        <img src={style.image} alt={style.name} className="w-full h-auto" />
                      </button>
                    ))}
                  </div>
                </div>

                <TabsContent value="upload" className="mt-6 space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                      <Upload className="w-5 h-5" />
                      Upload Your Images
                    </h3>
                    <p className="text-sm text-gray-600 mb-4">Upload high-quality images (JPG, PNG, WEBP). AI will remove backgrounds automatically.</p>
                    
                    <div className="flex items-center gap-3 mb-4">
                      <input
                        type="checkbox"
                        id="keepOriginal"
                        checked={keepOriginal}
                        onChange={(e) => setKeepOriginal(e.target.checked)}
                        className="w-4 h-4"
                      />
                      <label htmlFor="keepOriginal" className="text-sm">Keep original (don't remove background)</label>
                    </div>

                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        {isRemovingBg ? (
                          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                        ) : (
                          <>
                            <ImageIcon className="w-8 h-8 text-gray-400 mb-2" />
                            <p className="text-sm text-gray-600">Click to upload images</p>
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

                    <div className="grid grid-cols-4 gap-3 mt-4">
                      {uploadedImages.map((img, idx) => (
                        <button
                          key={idx}
                          onClick={() => addImageToCanvas(img)}
                          className="border-2 border-gray-200 rounded-lg p-2 hover:border-blue-500 hover:shadow-lg transition-all"
                        >
                          <img src={img} alt="Uploaded" className="w-full h-auto" />
                        </button>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="ai" className="mt-6 space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                      <Wand2 className="w-5 h-5" />
                      Generate Images with AI
                    </h3>
                    <p className="text-sm text-gray-600 mb-4">Describe any image you want and AI will create it for you!</p>
                    
                    <Textarea
                      placeholder="Example: A huge t-rex dinosaur showing its sharp teeth"
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      className="mb-3"
                      rows={3}
                    />
                    
                    <Button onClick={generateAIImage} disabled={isGenerating} className="w-full">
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
                            className="border-2 border-gray-200 rounded-lg p-2 hover:border-blue-500 hover:shadow-lg transition-all"
                          >
                            <img src={img} alt="Generated" className="w-full h-auto" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="text" className="mt-6 space-y-6">
                  {/* Classic Text */}
                  <div>
                    <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                      <Type className="w-5 h-5" />
                      Add Classic Text
                    </h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium">Main Text</label>
                        <div className="flex gap-2 mt-1">
                          <Input
                            value={mainText}
                            onChange={(e) => setMainText(e.target.value)}
                            placeholder="Enter main text"
                            maxLength={20}
                          />
                          <Button onClick={() => addTextToCanvas(mainText, { fontSize: mainTextSize, fill: textColor })}>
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
                            className="flex-1"
                          />
                          <span className="text-sm">{mainTextSize}px</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm">Color:</span>
                            <Dialog>
                              <DialogTrigger asChild>
                                <button
                                  className="w-8 h-8 rounded border-2 border-gray-300"
                                  style={{ backgroundColor: textColor }}
                                />
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Pick a color</DialogTitle>
                                </DialogHeader>
                                <HexColorPicker color={textColor} onChange={setTextColor} />
                              </DialogContent>
                            </Dialog>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-medium">Secondary Text</label>
                        <div className="flex gap-2 mt-1">
                          <Input
                            value={secondaryText}
                            onChange={(e) => setSecondaryText(e.target.value)}
                            placeholder="Enter secondary text"
                            maxLength={20}
                          />
                          <Button onClick={() => addTextToCanvas(secondaryText, { fontSize: secondaryTextSize, fill: secondaryTextColor, top: canvas?.height / 2 + 60 })}>
                            Add
                          </Button>
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-medium">Bottom Text</label>
                        <div className="flex gap-2 mt-1">
                          <Input
                            value={bottomText}
                            onChange={(e) => setBottomText(e.target.value)}
                            placeholder="Enter bottom text"
                            maxLength={20}
                          />
                          <Button onClick={() => addTextToCanvas(bottomText, { fontSize: bottomTextSize, fill: bottomTextColor, top: canvas?.height - 80 })}>
                            Add
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Stylized Text */}
                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold mb-3">Add Stylized Text (AI)</h3>
                    <p className="text-sm text-gray-600 mb-4">Choose a style and let AI create stunning text graphics</p>
                    
                    <div className="grid grid-cols-5 gap-2 mb-4 max-h-64 overflow-y-auto">
                      {textStyles.map(style => (
                        <button
                          key={style.id}
                          onClick={() => setSelectedTextStyle(style.id)}
                          className={`p-1 rounded border-2 transition-all ${
                            selectedTextStyle === style.id ? 'border-blue-500' : 'border-gray-200'
                          }`}
                        >
                          <img src={style.thumb} alt={style.name} className="w-full h-auto" />
                        </button>
                      ))}
                    </div>

                    <Input
                      value={stylizedText}
                      onChange={(e) => setStylizedText(e.target.value)}
                      placeholder="Enter text to stylize"
                      maxLength={20}
                      className="mb-3"
                    />

                    <Button
                      onClick={generateStylizedText}
                      disabled={isGeneratingText}
                      className="w-full"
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
                    <h3 className="text-lg font-semibold mb-3">Background Images</h3>
                    <div className="grid grid-cols-6 gap-2 max-h-64 overflow-y-auto">
                      {backgrounds.map(bg => (
                        <button
                          key={bg.id}
                          onClick={() => addBackgroundToCanvas(bg)}
                          className="border-2 border-gray-200 rounded hover:border-blue-500 transition-all"
                        >
                          <img src={bg.thumb} alt={`Background ${bg.id}`} className="w-full h-auto" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Valentine's Stickers */}
                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold mb-3">Valentine's Day Stickers</h3>
                    <div className="grid grid-cols-6 gap-2">
                      {valentines.map(v => (
                        <button
                          key={v.id}
                          onClick={() => addImageToCanvas(v.full)}
                          className="border-2 border-gray-200 rounded hover:border-blue-500 transition-all p-1"
                        >
                          <img src={v.thumb} alt={v.id} className="w-full h-auto" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Decorative Elements */}
                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold mb-3">Decorative Elements</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Hearts</label>
                        <select
                          value={selectedHearts}
                          onChange={(e) => setSelectedHearts(e.target.value)}
                          className="w-full mt-1 border rounded px-3 py-2"
                        >
                          <option value="none">No Hearts</option>
                          <option value="v1">Hearts V1</option>
                          <option value="v2">Hearts V2</option>
                          <option value="v3">Hearts V3</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-sm font-medium">Flames</label>
                        <select
                          value={selectedFlames}
                          onChange={(e) => setSelectedFlames(e.target.value)}
                          className="w-full mt-1 border rounded px-3 py-2"
                        >
                          <option value="none">No Flames</option>
                          <option value="v1">Flames V1</option>
                          <option value="v2">Flames V2</option>
                          <option value="v3">Flames V3</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-sm font-medium">Stars</label>
                        <select
                          value={selectedStars}
                          onChange={(e) => setSelectedStars(e.target.value)}
                          className="w-full mt-1 border rounded px-3 py-2"
                        >
                          <option value="none">No Stars</option>
                          <option value="v1">Stars V1</option>
                          <option value="v2">Stars V2</option>
                          <option value="v3">Stars V3</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-sm font-medium">Lightning</label>
                        <select
                          value={selectedLightning}
                          onChange={(e) => setSelectedLightning(e.target.value)}
                          className="w-full mt-1 border rounded px-3 py-2"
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
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Design Preview</h3>
              <div className="bg-gray-100 rounded-lg p-4 flex items-center justify-center">
                <canvas ref={canvasRef} className="border border-gray-300 shadow-lg" />
              </div>
              <div className="mt-4 flex gap-2">
                <Button onClick={deleteSelected} variant="destructive" className="flex-1">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Selected
                </Button>
              </div>
            </Card>

            {/* Size Selection */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Select Sizes</h3>
              
              <div className="mb-4">
                <h4 className="font-medium mb-2">Adult Sizes</h4>
                <div className="grid grid-cols-4 gap-2">
                  {adultSizes.map(size => (
                    <button
                      key={size}
                      onClick={() => handleSizeToggle('adult', size)}
                      className={`py-2 px-3 rounded border-2 transition-all ${
                        selectedSizes.adult[size]
                          ? 'bg-blue-500 text-white border-blue-500'
                          : 'border-gray-300 hover:border-blue-300'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Kids Sizes (Only $39.95)</h4>
                <div className="grid grid-cols-4 gap-2">
                  {kidsSizes.map(size => (
                    <button
                      key={size}
                      onClick={() => handleSizeToggle('kids', size)}
                      className={`py-2 px-3 rounded border-2 transition-all ${
                        selectedSizes.kids[size]
                          ? 'bg-green-500 text-white border-green-500'
                          : 'border-gray-300 hover:border-green-300'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-lg font-semibold">Price:</span>
                  <span className="text-2xl font-bold text-blue-600">$49.95</span>
                </div>
                <Button onClick={addToCart} className="w-full" size="lg">
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Add to Cart
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomTeeDesigner;