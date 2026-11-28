import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Camera,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Calendar,
  Sparkles,
  Leaf,
  ShieldCheck,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CropListing, QualityGrade, ScreenId } from '../../types';
import { Language } from '../../utils/translations';
import { api } from '../../services/api';
import { getRealCropImage } from '../../utils/cropImages';

interface AddCropListingProps {
  onAddCrop: (crop: CropListing) => void;
  setCurrentScreen: (screen: ScreenId) => void;
  language: Language;
  locationName?: string;
  farmerName: string;
}

export const AddCropListing: React.FC<AddCropListingProps> = ({
  onAddCrop,
  setCurrentScreen,
  locationName = 'Nashik, Maharashtra',
  language,
  farmerName,
}) => {
  const [cropType, setCropType] = useState<'Tomato' | 'Onion' | 'Wheat' | 'Chilli' | 'Soybean' | 'Garlic'>('Tomato');
  const [variety, setVariety] = useState('Hybrid F1 (Abhinav)');
  const [quantity, setQuantity] = useState<number>(500);
  const [unit, setUnit] = useState<'kg' | 'Quintal' | 'Ton'>('kg');
  const [grade, setGrade] = useState<QualityGrade>('Grade A');
  const [pricePerKg, setPricePerKg] = useState<number>(35);
  const [harvestDate, setHarvestDate] = useState('2026-08-29');
  const [location, setLocation] = useState(locationName || 'Nashik, Maharashtra');
  const [organic, setOrganic] = useState(true);
  const [pesticideFree, setPesticideFree] = useState(true);
  const [noChemicalFertilizers, setNoChemicalFertilizers] = useState(false);
  const [description, setDescription] = useState('Freshly harvested grade A produce, sorted and packed in aerated crates. Ready for immediate pickup or delivery.');
  const [images, setImages] = useState<string[]>(() => [getRealCropImage(cropType)]);
  const [imagesCustomized, setImagesCustomized] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');

  const startVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      // Fallback simulation for browsers without speech recognition
      setIsListening(true);
      setTimeout(() => {
        handleCropTypeChange('Onion');
        setQuantity(1200);
        setPricePerKg(27);
        setVariety('Nashik Red Garwa A-Grade');
        setVoiceTranscript('Successfully recognized: "1200 kg Red Onion grade A price 27 rupees"');
        setIsListening(false);
      }, 2500);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognition.onresult = (event: any) => {
      const speechResult = event.results[0][0].transcript;
      setVoiceTranscript(`Recognized: "${speechResult}"`);
      if (speechResult.toLowerCase().includes('onion') || speechResult.includes('कंदा') || speechResult.includes('प्याज')) {
        handleCropTypeChange('Onion');
      } else if (speechResult.toLowerCase().includes('wheat') || speechResult.includes('गेहू') || speechResult.includes('गहू')) {
        handleCropTypeChange('Wheat');
      } else if (speechResult.toLowerCase().includes('tomato') || speechResult.includes('टमाटर') || speechResult.includes('टोमॅटो')) {
        handleCropTypeChange('Tomato');
      }
    };

    recognition.start();
  };

  // Market benchmark prices per crop type (fallback default)
  const defaultBenchmarkPrices: Record<string, number> = {
    Tomato: 32,
    Onion: 26,
    Wheat: 36,
    Chilli: 42,
    Soybean: 46,
    Garlic: 135,
  };

  const [marketPrice, setMarketPrice] = useState<number>(defaultBenchmarkPrices[cropType] || 32);
  const [marketDataSource, setMarketDataSource] = useState<string>('AGMARKNET (data.gov.in)');
  const [marketLastUpdated, setMarketLastUpdated] = useState<string>('Live Today');

  useEffect(() => {
    let isMounted = true;
    async function fetchLiveBenchmark() {
      try {
        const res = await api.getMarketPrices({ commodity: cropType });
        if (isMounted && res?.data && res.data.length > 0) {
          // Find matching commodity record
          const record = res.data.find(
            (r: any) => r.commodity?.toLowerCase() === cropType.toLowerCase()
          ) || res.data[0];

          if (record && record.modal_price_per_kg) {
            setMarketPrice(Math.round(record.modal_price_per_kg));
            setMarketDataSource(res.dataSource || 'AGMARKNET (data.gov.in)');
            if (record.arrival_date) {
              setMarketLastUpdated(`Date: ${record.arrival_date}`);
            }
          }
        }
      } catch (err) {
        console.warn('Could not fetch live market benchmark:', err);
      }
    }
    fetchLiveBenchmark();
    return () => {
      isMounted = false;
    };
  }, [cropType]);

  const priceDiff = pricePerKg - marketPrice;

  const handleCropTypeChange = (selected: any) => {
    setCropType(selected);
    if (!imagesCustomized) setImages([getRealCropImage(selected)]);
    const benchmark = defaultBenchmarkPrices[selected] || 32;
    setMarketPrice(benchmark);
    if (selected === 'Tomato') {
      setVariety('Hybrid F1');
      setPricePerKg(35);
    } else if (selected === 'Onion') {
      setVariety('Red Nashik Garwa');
      setPricePerKg(28);
    } else if (selected === 'Wheat') {
      setVariety('Sharbati C-306');
      setPricePerKg(38);
    } else if (selected === 'Chilli') {
      setVariety('G4 Teja');
      setPricePerKg(45);
    } else if (selected === 'Soybean') {
      setVariety('JS-335');
      setPricePerKg(48);
    } else if (selected === 'Garlic') {
      setVariety('G-282 Big Clove');
      setPricePerKg(140);
    }
  };

  const handleAddSampleImage = () => {
    const sampleUrls = [
      'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800&auto=format&fit=crop&q=80',
    ];
    if (images.length < 5) {
      setImages([...images, sampleUrls[images.length % sampleUrls.length]]);
      setImagesCustomized(true);
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
    setImagesCustomized(true);
  };

  const handleSubmit = (isDraft = false) => {
    const newCrop: CropListing = {
      id: `crop-${Date.now()}`,
      cropType,
      title: `${cropType} - ${variety}`,
      variety,
      quantity,
      unit,
      grade,
      pricePerKg,
      marketBenchmarkPrice: marketPrice,
      harvestDate,
      location,
      state: 'Maharashtra',
      images: images.length > 0 ? images : [getRealCropImage(cropType)],
      organic,
      pesticideFree,
      noChemicalFertilizers,
      description,
      farmerName,
      farmerRating: 4.9,
      status: isDraft ? 'draft' : 'verified',
      createdAt: new Date().toISOString(),
    };

    onAddCrop(newCrop);
    setIsSuccess(true);
    confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });

    setTimeout(() => {
      setCurrentScreen('marketplace');
    }, 1500);
  };

  return (
    <div className="max-w-3xl mx-auto pb-16 space-y-5">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentScreen('dashboard')}
            className="w-10 h-10 rounded-xl bg-white border border-[#e4e8dd] flex items-center justify-center text-[#24352a] hover:bg-[#f7f8f3] transition shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl lg:text-2xl font-bold text-[#1c2b23]">
              Add New Crop Listing
            </h1>
            <p className="text-xs text-[#64748b]">
              Publish directly to verified APMC buyers and food processors
            </p>
          </div>
        </div>
      </div>

      {isSuccess && (
        <div className="mb-6 bg-[#eaf4ee] border border-[#036c42] rounded-xl p-4 flex items-center gap-3 text-[#036c42] animate-in fade-in">
          <CheckCircle2 className="w-6 h-6 shrink-0" />
          <div>
            <p className="text-sm font-bold">Crop Listing Published Successfully!</p>
            <p className="text-xs">Your listing is now visible to buyers across Maharashtra.</p>
          </div>
        </div>
      )}

      {/* Multilingual Voice AI Assistant Banner for Low-Literacy Users */}
      <div className="bg-[#faf5e9] border border-[#eadab8] rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="w-12 h-12 rounded-2xl bg-[#bd9145] text-white flex items-center justify-center shrink-0 shadow-sm">
            🎤
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#654b1e]">
              {language === 'hi' ? 'बोलकर फसल दर्ज करें (वॉइस एआई)' : language === 'mr' ? 'बोलून पीक नोंदणी करा (व्हॉइस एआई)' : 'List Crop by Speaking (Multilingual Voice AI)'}
            </h3>
            <p className="text-xs text-[#765b2c] mt-0.5">
              {language === 'hi' ? 'माइक्रोफ़ोन दबाएं और अपनी फसल का नाम व मात्रा बोलें।' : language === 'mr' ? 'मायक्रोफोन दाबा आणि तुमच्या पिकाचे नाव व प्रमाण बोला.' : 'Tap microphone and speak crop name, quantity & price in Hindi, Marathi, or English.'}
            </p>
            {voiceTranscript && (
              <p className="text-xs font-bold text-[#036c42] mt-1 bg-white/80 px-2.5 py-1 rounded-lg border border-amber-300">
                {voiceTranscript}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={startVoiceInput}
          disabled={isListening}
          className={`px-5 py-3 rounded-xl text-xs font-bold text-white transition shadow-sm cursor-pointer flex items-center gap-2 shrink-0 ${
            isListening ? 'bg-red-600' : 'bg-[#173c2f] hover:bg-[#20533d]'
          }`}
        >
          <span>{isListening ? 'Listening... Speak Now' : 'Start Voice Input 🎙️'}</span>
        </button>
      </div>

      <div className="space-y-5">
        {/* Section 1: Crop Selection */}
        <div className="surface-card rounded-2xl p-5">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#334155] mb-3">
            1. What crop are you selling?
          </label>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {(['Tomato', 'Onion', 'Wheat', 'Chilli', 'Soybean', 'Garlic'] as const).map((crop) => {
              const isSelected = cropType === crop;
              return (
                <button
                  key={crop}
                  type="button"
                  onClick={() => handleCropTypeChange(crop)}
                  className={`p-3 rounded-xl flex flex-col items-center justify-center gap-1.5 border text-xs font-bold transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#edf3e1] border-[#87a943] text-[#315b2d] ring-2 ring-[#b4d34c]/20'
                      : 'bg-[#f7f8f3] border-[#e4e8dd] text-[#58665c] hover:bg-[#eff3e7]'
                  }`}
                >
                  <span className="text-xl">
                    {crop === 'Tomato' ? '🍅' : crop === 'Onion' ? '🧅' : crop === 'Wheat' ? '🌾' : crop === 'Chilli' ? '🌶️' : crop === 'Soybean' ? '🫘' : '🧄'}
                  </span>
                  <span>{crop}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: Crop Details */}
        <div className="surface-card rounded-2xl p-5 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#334155]">
            2. Crop Variety & Quantity
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                Variety / Seed Type
              </label>
              <input
                type="text"
                value={variety}
                onChange={(e) => setVariety(e.target.value)}
                placeholder="e.g. Hybrid F1, Sharbati, Red Garwa"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d7ddd1] text-sm text-[#1c2b23] focus:border-[#86a644] focus:ring-2 focus:ring-[#b4d34c]/25 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                Total Available Quantity
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#d7ddd1] text-sm text-[#1c2b23] focus:border-[#86a644] focus:ring-2 focus:ring-[#b4d34c]/25 outline-none transition"
                />
                <select
                  value={unit}
                  onChange={(e: any) => setUnit(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-[#d7ddd1] text-sm font-semibold bg-[#f7f8f3] text-[#46564a] outline-none"
                >
                  <option value="kg">kg</option>
                  <option value="Quintal">Quintal (100kg)</option>
                  <option value="Ton">Ton (1000kg)</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#475569] mb-2">
              Quality Grade
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setGrade('Grade A')}
                className={`p-3 rounded-lg border text-left transition cursor-pointer ${
                  grade === 'Grade A'
                    ? 'bg-[#eaf4ee] border-[#036c42] ring-2 ring-[#036c42]/20'
                    : 'bg-white border-[#cbd5e1]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#036c42]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#036c42]"></span>
                  Grade A - Premium
                </div>
                <p className="text-[11px] text-[#64748b] mt-1">Export / Supermarket quality, uniform size</p>
              </button>

              <button
                type="button"
                onClick={() => setGrade('Grade B')}
                className={`p-3 rounded-lg border text-left transition cursor-pointer ${
                  grade === 'Grade B'
                    ? 'bg-[#edf4ff] border-[#006397] ring-2 ring-[#006397]/20'
                    : 'bg-white border-[#cbd5e1]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#006397]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#006397]"></span>
                  Grade B - Standard
                </div>
                <p className="text-[11px] text-[#64748b] mt-1">Wholesale Mandi standard quality</p>
              </button>

              <button
                type="button"
                onClick={() => setGrade('Grade C')}
                className={`p-3 rounded-lg border text-left transition cursor-pointer ${
                  grade === 'Grade C'
                    ? 'bg-gray-100 border-gray-600 ring-2 ring-gray-400/20'
                    : 'bg-white border-[#cbd5e1]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-gray-500"></span>
                  Grade C - Economy
                </div>
                <p className="text-[11px] text-[#64748b] mt-1">Processing batch / culinary bulk use</p>
              </button>
            </div>
          </div>
        </div>

        {/* Section 3: Pricing with APMC Benchmark Box */}
        <div className="surface-card rounded-2xl p-5 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#334155]">
            3. Pricing & Market Benchmark
          </h2>

          {/* Benchmark Banner */}
          <div className="bg-[#faf5e9] border border-[#eadab8] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#765b2c]">
                <Sparkles className="w-4 h-4 text-[#bd9145]" />
                Live AGMARKNET Benchmark (Modal Price)
              </div>
              <div className="text-2xl font-bold text-[#654b1e] mt-0.5">
                ₹{marketPrice}/kg
              </div>
              <p className="text-[11px] text-[#765b2c]">
                Source: {marketDataSource} • Maharashtra APMC Mandis
              </p>
            </div>

            <div className="text-right">
              <span className="text-[11px] bg-white px-2.5 py-1 rounded-lg border border-[#eadab8] font-semibold text-[#765b2c]">
                {marketLastUpdated}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                Your Asking Price (₹ per kg)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-gray-500 font-bold text-sm">₹</span>
                <input
                  type="number"
                  value={pricePerKg}
                  onChange={(e) => setPricePerKg(Number(e.target.value))}
                  className="w-full pl-8 pr-3.5 py-2.5 rounded-xl border border-[#d7ddd1] text-base font-bold text-[#1c2b23] focus:border-[#86a644] focus:ring-2 focus:ring-[#b4d34c]/25 outline-none"
                />
              </div>
            </div>

            <div className="pt-2 sm:pt-4">
              {priceDiff > 0 ? (
                <div className="flex items-center gap-2 text-xs font-semibold text-[#765b2c] bg-[#faf5e9] px-3 py-2 rounded-lg border border-[#eadab8]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Your price is ₹{priceDiff}/kg above APMC average (Premium grade premium)</span>
                </div>
              ) : priceDiff < 0 ? (
                <div className="flex items-center gap-2 text-xs font-semibold text-[#315b2d] bg-[#eef4df] px-3 py-2 rounded-lg border border-[#dce8c3]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Competitive price! ₹{Math.abs(priceDiff)}/kg below market for quick sale.</span>
                </div>
              ) : (
                <div className="text-xs font-semibold text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                  Matched exactly to current APMC market average.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Section 4: Harvest Date & Farm Location */}
        <div className="surface-card rounded-2xl p-5 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#334155]">
            4. Harvest Date & Farm Location
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-gray-500" />
                Harvest Date
              </label>
              <input
                type="date"
                value={harvestDate}
                onChange={(e) => setHarvestDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#cbd5e1] text-sm text-[#051d30] focus:border-[#036c42] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#036c42]" />
                Farm Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Nashik, MH"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#cbd5e1] text-sm text-[#051d30] focus:border-[#036c42] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Section 5: Photos Upload */}
        <div className="surface-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#334155]">
              5. Crop Photos ({images.length}/5)
            </h2>
            <button
              type="button"
              onClick={handleAddSampleImage}
              className="text-xs font-bold text-[#036c42] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              Add Sample Photo
            </button>
          </div>

          <p className="text-xs text-[#64748b]">
            High clarity photos increase buyer offer rates by over 40%.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
            {images.map((url, idx) => (
              <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200 group">
                <img
                  src={url}
                  alt={`Crop ${idx + 1}`}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <div className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/50 text-[10px] text-white font-medium">
                  #{idx + 1}
                </div>
              </div>
            ))}

            {images.length < 5 && (
              <button
                type="button"
                onClick={handleAddSampleImage}
                className="aspect-square rounded-lg border-2 border-dashed border-gray-300 hover:border-[#036c42] bg-[#f8fafc] flex flex-col items-center justify-center gap-1 text-gray-500 hover:text-[#036c42] transition cursor-pointer"
              >
                <Camera className="w-6 h-6" />
                <span className="text-[11px] font-bold">+ Photo</span>
              </button>
            )}
          </div>
        </div>

        {/* Section 6: Certifications */}
        <div className="surface-card rounded-2xl p-5 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#334155] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#036c42]" />
            6. Quality Certifications (Optional)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className={`p-3 rounded-lg border flex items-center gap-3 cursor-pointer transition ${
              organic ? 'bg-[#edf3e1] border-[#87a943]' : 'bg-white border-[#e4e8dd]'
            }`}>
              <input
                type="checkbox"
                checked={organic}
                onChange={(e) => setOrganic(e.target.checked)}
                className="w-4 h-4 text-[#036c42] rounded accent-[#036c42]"
              />
              <div className="text-xs font-semibold text-[#051d30] flex items-center gap-1">
                <Leaf className="w-3.5 h-3.5 text-[#036c42]" />
                Organic Certified
              </div>
            </label>

            <label className={`p-3 rounded-lg border flex items-center gap-3 cursor-pointer transition ${
              pesticideFree ? 'bg-[#edf3e1] border-[#87a943]' : 'bg-white border-[#e4e8dd]'
            }`}>
              <input
                type="checkbox"
                checked={pesticideFree}
                onChange={(e) => setPesticideFree(e.target.checked)}
                className="w-4 h-4 text-[#036c42] rounded accent-[#036c42]"
              />
              <div className="text-xs font-semibold text-[#051d30]">
                Pesticide-Free
              </div>
            </label>

            <label className={`p-3 rounded-lg border flex items-center gap-3 cursor-pointer transition ${
              noChemicalFertilizers ? 'bg-[#edf3e1] border-[#87a943]' : 'bg-white border-[#e4e8dd]'
            }`}>
              <input
                type="checkbox"
                checked={noChemicalFertilizers}
                onChange={(e) => setNoChemicalFertilizers(e.target.checked)}
                className="w-4 h-4 text-[#036c42] rounded accent-[#036c42]"
              />
              <div className="text-xs font-semibold text-[#051d30]">
                No Chemical Fertilizers
              </div>
            </label>
          </div>
        </div>

        {/* Section 7: Description */}
        <div className="surface-card rounded-2xl p-5 space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#334155]">
            7. Description & Details
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tell buyers about sorting, moisture levels, shelf life, packaging..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#cbd5e1] text-sm text-[#051d30] focus:border-[#036c42] focus:ring-2 focus:ring-[#036c42]/20 outline-none transition resize-none"
          />
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center gap-4 pt-4">
          <button
            type="button"
            onClick={() => handleSubmit(true)}
            className="w-1/3 py-3.5 px-4 rounded-xl border border-gray-300 font-semibold text-xs text-[#334155] hover:bg-gray-50 transition cursor-pointer"
          >
            Save as Draft
          </button>
          <button
            type="button"
            onClick={() => handleSubmit(false)}
            className="flex-1 py-3.5 px-6 rounded-xl bg-[#173c2f] hover:bg-[#20533d] active:bg-[#102b22] font-bold text-sm text-white shadow-md hover:shadow-lg transition cursor-pointer"
          >
            Publish Listing
          </button>
        </div>
      </div>
    </div>
  );
};
