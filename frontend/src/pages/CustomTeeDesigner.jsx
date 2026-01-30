import React, { useState, useEffect, useRef } from 'react';
import { Canvas as FabricCanvas, FabricImage as Image, FabricText as Text } from 'fabric';
import { HexColorPicker } from 'react-colorful';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { toast } from '../hooks/use-toast';
import axios from 'axios';
import { Loader2, Upload, Wand2, Type } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Canvas size based on mask (scaled down from 2304x3024 maintaining aspect ratio)
const CANVAS_WIDTH = 288;  // Scale factor 0.125
const CANVAS_HEIGHT = 378; // Scale factor 0.125

const CustomTeeDesigner = () => {
  const canvasRef = useRef(null);
  const [canvas, setCanvas] = useState(null);
  const [selectedStyle, setSelectedStyle] = useState('black');
  const [tshirtImage, setTshirtImage] = useState('/blackfront.jpeg');
  const [uploadedImages, setUploadedImages] = useState([]);
  const [aiPrompt, setAiPrompt] = useState('');
  const [generatedImages, setGeneratedImages] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [mainText, setMainText] = useState('');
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
  const [selectedRainbow, setSelectedRainbow] = useState('none');
  const [selectedTexture, setSelectedTexture] = useState('none');
  const [showSizeModal, setShowSizeModal] = useState(false);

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

  const backgrounds = [
    { id: 2, name: 'Colourful 1', thumb: '/vintagetee/artwork/background_image/2-colourful_1-1758112326.webp', full: '/vintagetee/artwork/background_image/main/colourful_1.png' },
    { id: 3, name: 'Colourful 2', thumb: '/vintagetee/artwork/background_image/3-Colourful_2-1758112415.webp', full: '/vintagetee/artwork/background_image/main/colourful_2.png' },
    { id: 4, name: 'Colourful 3', thumb: '/vintagetee/artwork/background_image/4-Colourful_3-1758112472.webp', full: '/vintagetee/artwork/background_image/main/colourful_3.png' },
    { id: 5, name: 'Dark Blue', thumb: '/vintagetee/artwork/background_image/5-Dark_Blue-1758112630.webp', full: '/vintagetee/artwork/background_image/main/dark-blue.png' },
    { id: 7, name: 'Deep Purple', thumb: '/vintagetee/artwork/background_image/7-Deep_Purple-1758112748.webp', full: '/vintagetee/artwork/background_image/main/deep-purple.png' },
    { id: 8, name: 'Grey', thumb: '/vintagetee/artwork/background_image/8-Grey-1758112798.webp', full: '/vintagetee/artwork/background_image/main/grey.png' },
    { id: 12, name: 'Pink', thumb: '/vintagetee/artwork/background_image/12-Pink-1758112975.webp', full: '/vintagetee/artwork/background_image/main/pink.png' },
    { id: 13, name: 'Red', thumb: '/vintagetee/artwork/background_image/13-Red-1758113013.webp', full: '/vintagetee/artwork/background_image/main/red.png' },
    { id: 15, name: 'Blur Sky', thumb: '/vintagetee/artwork/background_image/15-Blur_Sky-1758113117.webp', full: '/vintagetee/artwork/background_image/main/blur_sky.png' },
    { id: 16, name: 'Tie Dye', thumb: '/vintagetee/artwork/background_image/16-Tie_Dye-1758113176.webp', full: '/vintagetee/artwork/background_image/main/tie_dye.png' },
    { id: 19, name: 'Chainlink Fence', thumb: '/vintagetee/artwork/background_image/19-Chainlink_Fence-1758113437.webp', full: '/vintagetee/artwork/background_image/main/chainlink_fence_bg.png' },
    { id: 22, name: 'Futuristic City', thumb: '/vintagetee/artwork/background_image/22-Futuristic_City-1758113576.webp', full: '/vintagetee/artwork/background_image/main/futuristic_city_bg.png' },
    { id: 23, name: 'City', thumb: '/vintagetee/artwork/background_image/23-City-1758113612.webp', full: '/vintagetee/artwork/background_image/main/city.png' },
    { id: 24, name: 'City Purple', thumb: '/vintagetee/artwork/background_image/24-City_Purple-1758113656.webp', full: '/vintagetee/artwork/background_image/main/city_purple.png' },
    { id: 36, name: 'Diamond Aqua', thumb: '/vintagetee/artwork/background_image/36-DIAMOND_AQUA-1759239230.webp', full: '/vintagetee/artwork/background_image/main/DIAMOND_AQUA.png' },
    { id: 37, name: 'Diamond Aussie', thumb: '/vintagetee/artwork/background_image/37-DIAMOND_AUSSIE-1759239242.webp', full: '/vintagetee/artwork/background_image/main/DIAMOND_AUSSIE.png' },
    { id: 39, name: 'Diamond Fire', thumb: '/vintagetee/artwork/background_image/39-DIAMOND_FIRE-1759239256.webp', full: '/vintagetee/artwork/background_image/main/DIAMOND_FIRE.png' },
    { id: 40, name: 'Diamond Purple', thumb: '/vintagetee/artwork/background_image/40-DIAMOND_PURPLE-1759239271.webp', full: '/vintagetee/artwork/background_image/main/DIAMOND_PURPLE .png' },
    { id: 41, name: 'Forrest', thumb: '/vintagetee/artwork/background_image/41-FORREST-1759239355.webp', full: '/vintagetee/artwork/background_image/main/FORREST.png' },
    { id: 42, name: 'Half Blue', thumb: '/vintagetee/artwork/background_image/42-HALF_BLUE-1759239369.webp', full: '/vintagetee/artwork/background_image/main/HALFTONE_BLUE.png' },
    { id: 43, name: 'Half Purple', thumb: '/vintagetee/artwork/background_image/43-HALF_PURPLE-1759239384.webp', full: '/vintagetee/artwork/background_image/main/HALFTONE_PURPLE.png' },
    { id: 44, name: 'Half Red Yellow', thumb: '/vintagetee/artwork/background_image/44-HALF_RED_YELLOW-1759239402.webp', full: '/vintagetee/artwork/background_image/main/HALFTONE_RED_YELLOW.png' },
    { id: 45, name: 'Moon', thumb: '/vintagetee/artwork/background_image/45-MOON-1759239417.webp', full: '/vintagetee/artwork/background_image/main/MOON.png' },
    { id: 46, name: 'Cloud Blue Green', thumb: '/vintagetee/artwork/background_image/46-CLOUD_BLUE_GREEN-1759239473.webp', full: '/vintagetee/artwork/background_image/main/NEW_BLUE_GREEN.png' },
    { id: 47, name: 'Cloud Light', thumb: '/vintagetee/artwork/background_image/47-CLOUD_LIGHT-1759239491.webp', full: '/vintagetee/artwork/background_image/main/NEW_LIGHT.png' },
    { id: 48, name: 'Cloud Red Yellow', thumb: '/vintagetee/artwork/background_image/48-CLOUD_RED_YELLOW-1759239553.webp', full: '/vintagetee/artwork/background_image/main/NEW_RED_YELLOW.png' },
    { id: 49, name: 'Cloud Orange Brown', thumb: '/vintagetee/artwork/background_image/49-CLOUD_ORANGE_BROWN-1759239571.webp', full: '/vintagetee/artwork/background_image/main/NEW_ORANGE_BROWN.png' },
    { id: 50, name: 'Cloud Purple', thumb: '/vintagetee/artwork/background_image/50-CLOUD_PURPLE-1759239587.webp', full: '/vintagetee/artwork/background_image/main/NEW_PURPLE.png' },
    { id: 51, name: 'Cloud Magenta', thumb: '/vintagetee/artwork/background_image/51-CLOUD_MAGENTA-1759239599.webp', full: '/vintagetee/artwork/background_image/main/NEW_MAGENTA.png' },
    { id: 53, name: 'Sunset', thumb: '/vintagetee/artwork/background_image/53-SUNSET-1759239650.webp', full: '/vintagetee/artwork/background_image/main/SUNSET.png' },
    { id: 57, name: 'Smoke', thumb: '/vintagetee/artwork/background_image/57-SMOKE-1768358702.webp', full: '/vintagetee/artwork/background_image/main/SMOKE_BG.png' },
    { id: 58, name: 'Beach Blue', thumb: '/vintagetee/artwork/background_image/58-BEACH_BLUE-1768358907.webp', full: '/vintagetee/artwork/background_image/main/BEACH_01.png' },
    { id: 59, name: 'Beach Orange', thumb: '/vintagetee/artwork/background_image/59-BEACH_ORANGE-1768358949.webp', full: '/vintagetee/artwork/background_image/main/BEACH_02.png' },
    { id: 60, name: 'Beach Red', thumb: '/vintagetee/artwork/background_image/60-BEACH_RED-1768358981.webp', full: '/vintagetee/artwork/background_image/main/BEACH_03.png' }
  ];

  const valentines = [
    { id: 'boyfriend', name: 'Boyfriend', thumb: '/vintagetee/artwork/valentines/boyfriend_thumb.webp' },
    { id: 'girlfriend', name: 'Girlfriend', thumb: '/vintagetee/artwork/valentines/girlfriend_thumb.webp' },
    { id: 'hot_husband', name: 'Hot Husband', thumb: '/vintagetee/artwork/valentines/hot_husband_thumb.webp' },
    { id: 'hot_wife', name: 'Hot Wife', thumb: '/vintagetee/artwork/valentines/hot_wife_thumb.webp' },
    { id: 'dilf', name: 'DILF', thumb: '/vintagetee/artwork/valentines/dilf_thumb.webp' },
    { id: 'milf', name: 'MILF', thumb: '/vintagetee/artwork/valentines/milf_thumb.webp' },
    { id: 'hot_bitch', name: 'Hot Bitch', thumb: '/vintagetee/artwork/valentines/hot_bitch_thumb.webp' },
    { id: 'galentines', name: 'Galentines', thumb: '/vintagetee/artwork/valentines/galentines_thumb.webp' },
    { id: 'ilove_my_boyfriend', name: 'I Love My Boyfriend', thumb: '/vintagetee/artwork/valentines/ilove_my_boyfriend_thumb.webp' },
    { id: 'ilove_my_girlfriend', name: 'I Love My Girlfriend', thumb: '/vintagetee/artwork/valentines/ilove_my_girlfriend_thumb.webp' },
    { id: 'luckiest_girl', name: 'Luckiest Girl Ever', thumb: '/vintagetee/artwork/valentines/luckiest_girl_ever_thumb.webp' },
    { id: 'luckiest_guy', name: 'Luckiest Guy Ever', thumb: '/vintagetee/artwork/valentines/luckiest_guy_ever_thumb.webp' },
    { id: 'wifey_for_lifey', name: 'Wifey For Lifey', thumb: '/vintagetee/artwork/valentines/wifey_for_lifey_export_thumb.webp' }
  ];

  const adultSizes = ['S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'];
  const kidsSizes = ['2', '4', '6', '8', '10', '12', '14'];

  useEffect(() => {
    if (canvasRef.current && !canvas) {
      const fabricCanvas = new FabricCanvas(canvasRef.current, {
        width: CANVAS_WIDTH,
        height: CANVAS_HEIGHT,
        backgroundColor: 'transparent'
      });

      // Load mask image as clipPath
      Image.fromURL('/mask.png', { crossOrigin: 'anonymous' }).then((maskImg) => {
        maskImg.scaleToWidth(CANVAS_WIDTH);
        maskImg.scaleToHeight(CANVAS_HEIGHT);
        fabricCanvas.clipPath = maskImg;
        fabricCanvas.renderAll();
      });

      // Constrain objects within canvas
      fabricCanvas.on('object:moving', (e) => constrainObject(e.target, fabricCanvas));
      fabricCanvas.on('object:scaling', (e) => constrainObject(e.target, fabricCanvas));
      fabricCanvas.on('object:rotating', (e) => constrainObject(e.target, fabricCanvas));

      setCanvas(fabricCanvas);

      return () => fabricCanvas.dispose();
    }
  }, []);

  const constrainObject = (obj, canvasInstance) => {
    if (!obj) return;
    const bounds = obj.getBoundingRect();
    
    if (bounds.left < 0) obj.left = Math.max(obj.left, obj.left - bounds.left);
    if (bounds.top < 0) obj.top = Math.max(obj.top, obj.top - bounds.top);
    if (bounds.left + bounds.width > canvasInstance.width) {
      obj.left = Math.min(obj.left, canvasInstance.width - bounds.width + obj.left - bounds.left);
    }
    if (bounds.top + bounds.height > canvasInstance.height) {
      obj.top = Math.min(obj.top, canvasInstance.height - bounds.height + obj.top - bounds.top);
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
        const imageUrl = `${BACKEND_URL}${response.data.url}`;
        setUploadedImages(prev => [...prev, imageUrl]);
        toast({ title: 'Image uploaded successfully!' });
      } catch (error) {
        console.error('Upload error:', error);
        toast({ title: 'Failed to upload image', description: error.response?.data?.detail || 'Please try again', variant: 'destructive' });
      } finally {
        setIsRemovingBg(false);
      }
    }
  };

  const addImageToCanvas = (imageUrl) => {
    if (!canvas) return;
    Image.fromURL(imageUrl, { crossOrigin: 'anonymous' }).then((img) => {
      const maxSize = Math.min(CANVAS_WIDTH * 0.5, CANVAS_HEIGHT * 0.5);
      const scale = Math.min(maxSize / img.width, maxSize / img.height);
      
      img.set({
        left: CANVAS_WIDTH / 2,
        top: CANVAS_HEIGHT / 2,
        scaleX: scale,
        scaleY: scale,
        originX: 'center',
        originY: 'center'
      });
      canvas.add(img);
      canvas.setActiveObject(img);
      constrainObject(img, canvas);
      canvas.renderAll();
    }).catch(err => {
      console.error('Error loading image:', err);
      toast({ title: 'Failed to add image', variant: 'destructive' });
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
      const imageUrl = `${BACKEND_URL}${response.data.image_url}`;
      setGeneratedImages(prev => [...prev, imageUrl]);
      toast({ title: 'Image generated successfully!' });
      setAiPrompt('');
    } catch (error) {
      console.error('Generation error:', error);
      toast({ title: 'Failed to generate image', description: error.response?.data?.detail || 'Please try again', variant: 'destructive' });
    } finally {
      setIsGenerating(false);
    }
  };

  const addTextToCanvas = (text) => {
    if (!canvas || !text.trim()) return;

    const fabricText = new Text(text, {
      left: CANVAS_WIDTH / 2,
      top: CANVAS_HEIGHT / 2,
      fill: textColor,
      fontSize: mainTextSize,
      originX: 'center',
      originY: 'center',
      fontWeight: 'bold'
    });

    canvas.add(fabricText);
    canvas.setActiveObject(fabricText);
    constrainObject(fabricText, canvas);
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
      const imageUrl = `${BACKEND_URL}${response.data.image_url}`;
      addImageToCanvas(imageUrl);
      toast({ title: 'Stylized text generated!' });
      setStylizedText('');
    } catch (error) {
      console.error('Text generation error:', error);
      toast({ title: 'Failed to generate text', description: error.response?.data?.detail || 'Please try again', variant: 'destructive' });
    } finally {
      setIsGeneratingText(false);
    }
  };

  const addBackgroundToCanvas = (bg) => {
    if (!canvas) return;
    Image.fromURL(bg.full, { crossOrigin: 'anonymous' }).then((img) => {
      const scale = Math.min(CANVAS_WIDTH / img.width, CANVAS_HEIGHT / img.height);
      img.set({
        left: CANVAS_WIDTH / 2,
        top: CANVAS_HEIGHT / 2,
        scaleX: scale,
        scaleY: scale,
        originX: 'center',
        originY: 'center'
      });
      canvas.add(img);
      canvas.sendToBack(img);
      setSelectedBackground(bg.id);
      canvas.renderAll();
    });
  };

  const addEmojiToCanvas = (emojiType) => {
    if (!canvas) return;
    const emojiMap = {
      hearts: '/vintagetee/artwork/emojis/heart.webp',
      flames: '/vintagetee/artwork/emojis/flame.webp',
      stars: '/vintagetee/artwork/emojis/star.webp',
      lightning: '/vintagetee/artwork/emojis/lightning.webp',
      rainbow: '/vintagetee/artwork/emojis/rainbow.webp',
      texture: '/vintagetee/artwork/emojis/textureicon.webp'
    };

    const emojiUrl = emojiMap[emojiType];
    if (emojiUrl) {
      addImageToCanvas(emojiUrl);
    }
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
    
    constrainObject(activeObject, canvas);
    canvas.renderAll();
  };

  const clearDesign = () => {
    if (!canvas) return;
    canvas.clear();
    canvas.backgroundColor = 'transparent';
    // Reload mask
    Image.fromURL('/mask.png', { crossOrigin: 'anonymous' }).then((maskImg) => {
      maskImg.scaleToWidth(CANVAS_WIDTH);
      maskImg.scaleToHeight(CANVAS_HEIGHT);
      canvas.clipPath = maskImg;
      canvas.renderAll();
    });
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
      <div style={{ backgroundColor: '#000', color: '#fff', padding: '15px 0', borderBottom: '1px solid #ddd' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 'bold', margin: 0, letterSpacing: '1px' }}>ZERO CUSTOMS</h1>
            <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#aaa' }}>Custom Vintage Tee & Crew (Unisex)</p>
          </div>
          <button style={{ backgroundColor: '#4CAF50', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' }}>
            SHIPS IN 48HRS
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: '1400px', margin: '30px auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', padding: '0 20px' }}>
        {/* LEFT: Canvas & Tools */}
        <div>
          {/* T-Shirt Preview */}
          <div style={{ backgroundColor: '#f5f5f5', padding: '20px', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '550px', position: 'relative' }}>
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <img src={tshirtImage} alt=\"T-shirt mockup\" style={{ maxWidth: '100%', height: 'auto', display: 'block' }} crossOrigin=\"anonymous\" />
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', pointerEvents: 'all' }}>
                <canvas ref={canvasRef} style={{ display: 'block', border: '1px dashed rgba(0,0,0,0.1)' }} />
              </div>
            </div>
          </div>

          {/* Manipulation Tools */}
          <div style={{ marginTop: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
              <button onClick={() => manipulateObject('flipH')} style={toolButtonStyle}>
                <img src=\"/vintagetee/artwork/tools_icons/flip_horizontal.png\" alt=\"Flip H\" style={{ width: '20px', height: '20px' }} />
              </button>
              <button onClick={() => manipulateObject('left')} style={toolButtonStyle}>
                <img src=\"/vintagetee/artwork/tools_icons/left.png\" alt=\"Left\" style={{ width: '20px', height: '20px' }} />
              </button>
              <button onClick={() => manipulateObject('up')} style={toolButtonStyle}>
                <img src=\"/vintagetee/artwork/tools_icons/up.png\" alt=\"Up\" style={{ width: '20px', height: '20px' }} />
              </button>
              <button onClick={() => manipulateObject('bigger')} style={toolButtonStyle}>
                <img src=\"/vintagetee/artwork/tools_icons/bigger.png\" alt=\"Bigger\" style={{ width: '20px', height: '20px' }} />
              </button>
              <button onClick={() => manipulateObject('rotateRight')} style={toolButtonStyle}>
                <img src=\"/vintagetee/artwork/tools_icons/rotate_clockwise.png\" alt=\"Rotate R\" style={{ width: '20px', height: '20px' }} />
              </button>
              <button onClick={() => manipulateObject('forward')} style={toolButtonStyle}>
                <img src=\"/vintagetee/artwork/tools_icons/forward.png\" alt=\"Forward\" style={{ width: '20px', height: '20px' }} />
              </button>
              <button onClick={() => manipulateObject('delete')} style={toolButtonStyle}>
                <img src=\"/vintagetee/artwork/tools_icons/delete.png\" alt=\"Delete\" style={{ width: '20px', height: '20px' }} />
              </button>

              <button onClick={() => manipulateObject('flipV')} style={toolButtonStyle}>
                <img src=\"/vintagetee/artwork/tools_icons/flip_vertical.png\" alt=\"Flip V\" style={{ width: '20px', height: '20px' }} />
              </button>
              <button onClick={() => manipulateObject('right')} style={toolButtonStyle}>
                <img src=\"/vintagetee/artwork/tools_icons/right.png\" alt=\"Right\" style={{ width: '20px', height: '20px' }} />
              </button>
              <button onClick={() => manipulateObject('down')} style={toolButtonStyle}>
                <img src=\"/vintagetee/artwork/tools_icons/down.png\" alt=\"Down\" style={{ width: '20px', height: '20px' }} />
              </button>
              <button onClick={() => manipulateObject('smaller')} style={toolButtonStyle}>
                <img src=\"/vintagetee/artwork/tools_icons/smaller.png\" alt=\"Smaller\" style={{ width: '20px', height: '20px' }} />
              </button>
              <button onClick={() => manipulateObject('rotateLeft')} style={toolButtonStyle}>
                <img src=\"/vintagetee/artwork/tools_icons/rotate_anticlockwise.png\" alt=\"Rotate L\" style={{ width: '20px', height: '20px' }} />
              </button>
              <button onClick={() => manipulateObject('backward')} style={toolButtonStyle}>
                <img src=\"/vintagetee/artwork/tools_icons/back.png\" alt=\"Backward\" style={{ width: '20px', height: '20px' }} />
              </button>
              <button onClick={clearDesign} style={toolButtonStyle}>
                <img src=\"/vintagetee/artwork/tools_icons/cancel.png\" alt=\"Clear\" style={{ width: '20px', height: '20px' }} />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Controls Panel - Continue in next message due to character limit */}
        <div style={{ maxHeight: '800px', overflowY: 'auto', paddingRight: '10px' }}>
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
                <input type=\"checkbox\" id=\"keepOriginal\" checked={keepOriginal} onChange={(e) => setKeepOriginal(e.target.checked)} />
                <label htmlFor=\"keepOriginal\" style={{ fontSize: '13px' }}>Do not remove background. (Keep Original)</label>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginBottom: '15px', flexWrap: 'wrap' }}>
                {imageStyles.map(style => (
                  <label key={style.id} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px' }}>
                    <input type=\"radio\" name=\"imageStyle\" value={style.id} checked={selectedImageStyle === style.id} onChange={() => setSelectedImageStyle(style.id)} />
                    {style.name}
                  </label>
                ))}
              </div>

              <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '2px dashed #00bcd4', borderRadius: '8px', padding: '30px', cursor: 'pointer', backgroundColor: '#fff', marginBottom: '15px' }}>
                {isRemovingBg ? <Loader2 className=\"animate-spin\" size={40} /> : (<><Upload size={40} color=\"#00bcd4\" /><span style={{ marginTop: '10px', fontSize: '14px', fontWeight: 'bold' }}>Upload Photo</span></>)}
                <input type=\"file\" style={{ display: 'none' }} accept=\"image/*\" multiple onChange={handleImageUpload} disabled={isRemovingBg || uploadedImages.length >= 8} />
              </label>

              {uploadedImages.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                  {uploadedImages.map((img, idx) => (
                    <button key={idx} onClick={() => addImageToCanvas(img)} style={{ border: '2px solid #ddd', borderRadius: '8px', padding: '5px', backgroundColor: '#fff', cursor: 'pointer' }}>
                      <img src={img} alt=\"Uploaded\" style={{ width: '100%', height: 'auto', borderRadius: '4px' }} />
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
              <p style={{ fontSize: '12px', color: '#666', margin: '0 0 10px 0' }}>Prompt Example: A basketball on fire flying through the air</p>

              <textarea value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} placeholder=\"Begin typing to generate an image\" style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', minHeight: '80px', fontSize: '13px', marginBottom: '10px' }} />
              <button onClick={generateAIImage} disabled={isGenerating} style={{ width: '100%', padding: '12px', backgroundColor: '#000', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer' }}>
                {isGenerating ? 'Generating...' : 'Generate'}
              </button>

              {generatedImages.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginTop: '15px' }}>
                  {generatedImages.map((img, idx) => (
                    <button key={idx} onClick={() => addImageToCanvas(img)} style={{ border: '2px solid #ddd', borderRadius: '8px', padding: '5px', backgroundColor: '#fff', cursor: 'pointer' }}>
                      <img src={img} alt=\"Generated\" style={{ width: '100%', height: 'auto', borderRadius: '4px' }} />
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

              <div style={{ marginBottom: '15px' }}>
                <label style={{ fontSize: '13px', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Main Text</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input type=\"text\" value={mainText} onChange={(e) => setMainText(e.target.value)} placeholder=\"Add your main text\" maxLength={20} style={{ flex: 1, padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px' }} />
                  <Dialog>
                    <DialogTrigger asChild>
                      <button style={{ width: '40px', height: '40px', border: '2px solid #ddd', borderRadius: '4px', backgroundColor: textColor, cursor: 'pointer' }} />
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader><DialogTitle>Pick a color</DialogTitle></DialogHeader>
                      <HexColorPicker color={textColor} onChange={setTextColor} />
                    </DialogContent>
                  </Dialog>
                </div>
                <input type=\"range\" min=\"12\" max=\"120\" value={mainTextSize} onChange={(e) => setMainTextSize(Number(e.target.value))} style={{ width: '100%', marginTop: '8px' }} />
                <div style={{ textAlign: 'right', fontSize: '12px', color: '#666' }}>{mainTextSize}px</div>
              </div>

              <button onClick={() => addTextToCanvas(mainText)} style={{ width: '100%', padding: '10px', backgroundColor: '#9c27b0', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer' }}>
                Add Text to Design
              </button>
            </div>
          </div>

          {/* Stylized Text */}
          <div style={sectionStyle}>
            <div style={{ backgroundColor: '#fff3e0', padding: '15px', borderRadius: '8px' }}>
              <h4 style={{ margin: '0 0 10px 0', fontSize: '16px', fontWeight: 'bold' }}>ADD STYLISED TEXT</h4>
              <p style={{ fontSize: '12px', color: '#666', margin: '0 0 15px 0' }}>Pick from our curated fonts list.</p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '15px', maxHeight: '400px', overflowY: 'auto', padding: '5px' }}>
                {textStyles.map(style => (
                  <button key={style.id} onClick={() => setSelectedTextStyle(style.id)} style={{ border: selectedTextStyle === style.id ? '3px solid #ff9800' : '2px solid #ddd', borderRadius: '8px', padding: '8px', backgroundColor: '#000', cursor: 'pointer', aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    <img src={`/text_styles/${style.file}`} alt={style.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </button>
                ))}
              </div>

              <input type=\"text\" value={stylizedText} onChange={(e) => setStylizedText(e.target.value)} placeholder=\"Type your text here\" maxLength={20} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px', marginBottom: '10px' }} />
              <button onClick={generateStylizedText} disabled={isGeneratingText} style={{ width: '100%', padding: '12px', backgroundColor: '#000', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer' }}>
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
                <button onClick={() => setSelectedValentine('none')} style={{ padding: '20px 10px', border: selectedValentine === 'none' ? '3px solid #e91e63' : '2px solid #ddd', borderRadius: '8px', backgroundColor: '#000', color: '#fff', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>
                  NONE
                </button>
                {valentines.map(v => (
                  <button key={v.id} onClick={() => { setSelectedValentine(v.id); addImageToCanvas(v.thumb); }} style={{ padding: '4px', border: selectedValentine === v.id ? '3px solid #e91e63' : '2px solid #ddd', borderRadius: '8px', backgroundColor: '#fff', cursor: 'pointer' }}>
                    <img src={v.thumb} alt={v.name} style={{ width: '100%', height: 'auto' }} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Add More Stuff */}
          <div style={sectionStyle}>
            <div style={{ backgroundColor: '#f5f5f5', padding: '15px', borderRadius: '8px' }}>
              <h4 style={{ margin: '0 0 15px 0', fontSize: '16px', fontWeight: 'bold' }}>ADD MORE STUFF!</h4>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontSize: '13px', fontWeight: 'bold', display: 'block', marginBottom: '10px' }}>Background Image</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px', maxHeight: '200px', overflowY: 'auto', padding: '5px' }}>
                  {backgrounds.map(bg => (
                    <button key={bg.id} onClick={() => addBackgroundToCanvas(bg)} style={{ border: selectedBackground === bg.id ? '3px solid #4CAF50' : '2px solid #ddd', borderRadius: '4px', padding: '4px', backgroundColor: '#fff', cursor: 'pointer', aspectRatio: '1' }}>
                      <img src={bg.thumb} alt={bg.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '2px' }} />
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ fontSize: '13px', fontWeight: 'bold', display: 'block', marginBottom: '10px' }}>Emojis & Elements</label>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button onClick={() => addEmojiToCanvas('hearts')} style={{ padding: '8px 12px', border: '2px solid #ddd', borderRadius: '4px', backgroundColor: '#fff', cursor: 'pointer', fontSize: '13px' }}>❤️ Hearts</button>
                  <button onClick={() => addEmojiToCanvas('flames')} style={{ padding: '8px 12px', border: '2px solid #ddd', borderRadius: '4px', backgroundColor: '#fff', cursor: 'pointer', fontSize: '13px' }}>🔥 Flames</button>
                  <button onClick={() => addEmojiToCanvas('stars')} style={{ padding: '8px 12px', border: '2px solid #ddd', borderRadius: '4px', backgroundColor: '#fff', cursor: 'pointer', fontSize: '13px' }}>⭐ Stars</button>
                  <button onClick={() => addEmojiToCanvas('lightning')} style={{ padding: '8px 12px', border: '2px solid #ddd', borderRadius: '4px', backgroundColor: '#fff', cursor: 'pointer', fontSize: '13px' }}>⚡ Lightning</button>
                  <button onClick={() => addEmojiToCanvas('rainbow')} style={{ padding: '8px 12px', border: '2px solid #ddd', borderRadius: '4px', backgroundColor: '#fff', cursor: 'pointer', fontSize: '13px' }}>🌈 Rainbow</button>
                  <button onClick={() => addEmojiToCanvas('texture')} style={{ padding: '8px 12px', border: '2px solid #ddd', borderRadius: '4px', backgroundColor: '#fff', cursor: 'pointer', fontSize: '13px' }}>🎨 Texture</button>
                </div>
              </div>
            </div>
          </div>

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
              marginTop: '20px'
            }}
          >
            Choose Your Size
          </button>
        </div>
      </div>

      {/* Size Selection Modal */}
      {showSizeModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#fff', borderRadius: '8px', padding: '30px', maxWidth: '600px', width: '90%', maxHeight: '80vh', overflowY: 'auto' }}>
            <h2 style={{ margin: '0 0 20px 0', fontSize: '24px', fontWeight: 'bold' }}>Choose your sizes</h2>

            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px' }}>Adult Sizes</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                {adultSizes.map(size => (
                  <button key={size} onClick={() => handleSizeToggle('adult', size)} style={{ padding: '15px', border: '2px solid ' + (selectedSizes.adult[size] ? '#4CAF50' : '#ddd'), borderRadius: '8px', backgroundColor: selectedSizes.adult[size] ? '#e8f5e9' : '#fff', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' }}>
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px' }}>Kids Sizes (Only $39.95)</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                {kidsSizes.map(size => (
                  <button key={size} onClick={() => handleSizeToggle('kids', size)} style={{ padding: '15px', border: '2px solid ' + (selectedSizes.kids[size] ? '#FF9800' : '#ddd'), borderRadius: '8px', backgroundColor: selectedSizes.kids[size] ? '#fff3e0' : '#fff', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' }}>
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setShowSizeModal(false)} style={{ flex: 1, padding: '15px', backgroundColor: '#9e9e9e', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>
                Cancel
              </button>
              <button onClick={handleAddToCart} style={{ flex: 2, padding: '15px', backgroundColor: '#4CAF50', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>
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
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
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
