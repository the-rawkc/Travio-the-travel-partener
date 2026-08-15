import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Search,
    MapPin,
    Sun,
    CloudRain,
    CloudSnow,
    Cloud,
    Star,
    Compass,
    Calendar,
    Navigation,
    ArrowRight
} from 'lucide-react';

interface Attraction {
    name: string;
    category: string;
    rating: number;
}

interface DestinationGuide {
    id: string;
    name: string;
    country: string;
    rating: number;
    reviewsCount: number;
    tagline: string;
    weather: {
        temp: number;
        condition: 'sunny' | 'rainy' | 'snowy' | 'cloudy';
        humidity: string;
    };
    topAttractions: Attraction[];
    bestTime: string;
    bgGradient: string;
}

const DESTINATION_GUIDES: DestinationGuide[] = [
    {
        id: 'paris',
        name: 'Paris',
        country: 'France',
        rating: 4.8,
        reviewsCount: 1540,
        tagline: 'The City of Light, romance, fashion, and haute cuisine.',
        weather: { temp: 22, condition: 'sunny', humidity: '55%' },
        bestTime: 'April to June & Sept to Oct',
        topAttractions: [
            { name: 'Eiffel Tower', category: 'Monument', rating: 4.9 },
            { name: 'Louvre Museum', category: 'Art Gallery', rating: 4.8 },
            { name: 'Arc de Triomphe', category: 'Historic Site', rating: 4.7 }
        ],
        bgGradient: 'from-amber-500/20 to-rose-500/20'
    },
    {
        id: 'kyoto',
        name: 'Kyoto',
        country: 'Japan',
        rating: 4.9,
        reviewsCount: 980,
        tagline: 'Ancient temples, colorful shrines, sublime gardens, and traditional teahouses.',
        weather: { temp: 18, condition: 'cloudy', humidity: '60%' },
        bestTime: 'October to November & March to May',
        topAttractions: [
            { name: 'Fushimi Inari Shrine', category: 'Shrine', rating: 4.9 },
            { name: 'Kinkaku-ji (Golden Pavilion)', category: 'Temple', rating: 4.8 },
            { name: 'Arashiyama Bamboo Grove', category: 'Nature Walk', rating: 4.7 }
        ],
        bgGradient: 'from-pink-500/20 to-red-500/20'
    },
    {
        id: 'bali',
        name: 'Bali',
        country: 'Indonesia',
        rating: 4.7,
        reviewsCount: 2310,
        tagline: 'Tropical paradise famed for forested volcanic mountains, beaches, and coral reefs.',
        weather: { temp: 29, condition: 'rainy', humidity: '80%' },
        bestTime: 'April to October (Dry Season)',
        topAttractions: [
            { name: 'Ubud Monkey Forest', category: 'Wildlife Sanctuary', rating: 4.6 },
            { name: 'Tanah Lot Temple', category: 'Sea Temple', rating: 4.8 },
            { name: 'Uluwatu Cliff temple', category: 'Scenic Spot', rating: 4.7 }
        ],
        bgGradient: 'from-teal-500/20 to-emerald-500/20'
    },
    {
        id: 'manali',
        name: 'Manali',
        country: 'India',
        rating: 4.6,
        reviewsCount: 740,
        tagline: 'High-altitude Himalayan resort town known for hiking, ski slopes, and peaceful vibes.',
        weather: { temp: 8, condition: 'snowy', humidity: '65%' },
        bestTime: 'October to February (Snow) & March to June',
        topAttractions: [
            { name: 'Solang Valley', category: 'Adventure Sports', rating: 4.7 },
            { name: 'Hadimba Wooden Temple', category: 'Historic Site', rating: 4.6 },
            { name: 'Rohtang Pass Tunnel', category: 'Scenic Mountain Pass', rating: 4.8 }
        ],
        bgGradient: 'from-sky-500/20 to-blue-500/20'
    },
    {
        id: 'rome',
        name: 'Rome',
        country: 'Italy',
        rating: 4.8,
        reviewsCount: 1890,
        tagline: 'A potent blend of haunting ruins, awe-inspiring art, and vibrant street life.',
        weather: { temp: 24, condition: 'sunny', humidity: '50%' },
        bestTime: 'mid-March to May & Sept to Nov',
        topAttractions: [
            { name: 'Colosseum ruins', category: 'Amphitheatre', rating: 4.9 },
            { name: 'Trevi Fountain', category: 'Baroque Monument', rating: 4.8 },
            { name: 'Vatican Museums', category: 'Cathedral / Art', rating: 4.9 }
        ],
        bgGradient: 'from-purple-500/20 to-indigo-500/20'
    }
];

const DestinationsExplorerPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedGuide, setSelectedGuide] = useState<DestinationGuide | null>(DESTINATION_GUIDES[0]);

    const filteredDestinations = DESTINATION_GUIDES.filter(d =>
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.country.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getWeatherIcon = (cond: 'sunny' | 'rainy' | 'snowy' | 'cloudy') => {
        switch (cond) {
            case 'sunny':
                return <Sun className="w-6 h-6 text-yellow-400 animate-spin-slow" />;
            case 'rainy':
                return <CloudRain className="w-6 h-6 text-blue-400" />;
            case 'snowy':
                return <CloudSnow className="w-6 h-6 text-sky-200" />;
            case 'cloudy':
                return <Cloud className="w-6 h-6 text-slate-350" />;
            default:
                return <Sun className="w-6 h-6 text-yellow-405" />;
        }
    };

    const handleStartPlanning = (dest: string) => {
        // Navigate to Plan Trip Page and pass state with destination prefilled
        navigate('/plan-trip', { state: { prefilledDestination: dest } });
    };

    return (
        <div className="py-10 px-4 max-w-6xl mx-auto">
            {/* Header */}
            <div className="mb-10 text-center sm:text-left">
                <h1 className="text-3xl font-extrabold tracking-tight flex items-center justify-center sm:justify-start gap-2">
                    <Compass className="text-blue-500 w-8 h-8" />
                    Destinations Guide Explorer
                </h1>
                <p className="text-slate-400 mt-1">Explore top international hotspots, dynamic weather conditions, and start planning</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Side: Destination search list */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-3 text-slate-500 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search destinations..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-slate-800/80 border border-slate-700 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                    </div>

                    <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                        {filteredDestinations.map(dest => {
                            const active = selectedGuide?.id === dest.id;
                            return (
                                <button
                                    key={dest.id}
                                    onClick={() => setSelectedGuide(dest)}
                                    className={`w-full text-left p-4 rounded-xl border transition-all ${active
                                        ? 'bg-blue-600/10 border-blue-500 text-slate-150'
                                        : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800 text-slate-300'
                                        }`}
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-bold text-sm tracking-tight">{dest.name}</h3>
                                            <p className="text-xs text-slate-400 mt-0.5">{dest.country}</p>
                                        </div>
                                        <div className="flex items-center gap-1 text-xs text-yellow-400 bg-slate-900/60 px-2 py-0.5 rounded border border-slate-700">
                                            <Star className="w-3 h-3 fill-current" />
                                            {dest.rating}
                                        </div>
                                    </div>
                                    <p className="text-[11px] text-slate-450 mt-2 truncate">{dest.tagline}</p>
                                </button>
                            );
                        })}
                        {filteredDestinations.length === 0 && (
                            <p className="text-center text-xs text-slate-500 py-6">No matching destinations found.</p>
                        )}
                    </div>
                </div>

                {/* Right Side: Detailed explorer guide view */}
                <div className="lg:col-span-2">
                    {selectedGuide ? (
                        <div className={`rounded-2xl border border-slate-700/80 bg-gradient-to-br ${selectedGuide.bgGradient} to-slate-900 p-6 sm:p-8 space-y-6 shadow-xl`}>

                            {/* Destination Header Title */}
                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 pb-6 border-b border-slate-850">
                                <div>
                                    <div className="flex items-center gap-2 text-xs text-blue-400 font-bold mb-1 opacity-80 uppercase tracking-widest">
                                        <MapPin className="w-3.5 h-3.5" />
                                        Explorer Spotlight
                                    </div>
                                    <h2 className="text-3xl font-black text-slate-100">{selectedGuide.name}, {selectedGuide.country}</h2>
                                    <p className="text-slate-350 text-sm mt-1 leading-relaxed max-w-xl">{selectedGuide.tagline}</p>
                                </div>

                                <div className="flex gap-2">
                                    <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 text-center min-w-[70px] shadow-sm">
                                        <div className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Rating</div>
                                        <div className="text-md font-bold text-yellow-400 flex items-center justify-center gap-0.5 mt-0.5">
                                            <Star className="w-4 h-4 fill-current" />
                                            {selectedGuide.rating}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Weather & Attraction Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                {/* Weather widget */}
                                <div className="bg-slate-950/40 rounded-xl border border-slate-800 p-5 flex flex-col justify-between">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Current Weather</h4>
                                            <p className="text-xs text-slate-450 mt-0.5">Real-time status estimates</p>
                                        </div>
                                        {getWeatherIcon(selectedGuide.weather.condition)}
                                    </div>
                                    <div className="mt-4 flex items-baseline gap-2">
                                        <span className="text-4xl font-extrabold text-slate-100">{selectedGuide.weather.temp}°C</span>
                                        <span className="text-xs capitalize text-slate-400">{selectedGuide.weather.condition}</span>
                                    </div>
                                    <div className="mt-3 pt-3 border-t border-slate-850 flex justify-between text-xs text-slate-400">
                                        <span>Humidity: {selectedGuide.weather.humidity}</span>
                                        <span>Best Season: {selectedGuide.bestTime.split(' (')[0]}</span>
                                    </div>
                                </div>

                                {/* Best Season info */}
                                <div className="bg-slate-950/40 rounded-xl border border-slate-800 p-5 flex flex-col justify-between">
                                    <div>
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Best Time to Visit</h4>
                                        <p className="text-xs text-slate-450 mt-0.5">Ideal seasonal windows</p>
                                    </div>
                                    <div className="mt-2 text-sm text-indigo-300 font-semibold bg-indigo-500/10 border border-indigo-500/20 p-3 rounded-lg flex items-center gap-2">
                                        <Calendar className="w-4 h-4 flex-shrink-0" />
                                        {selectedGuide.bestTime}
                                    </div>
                                    <p className="text-[11px] text-slate-400 leading-relaxed mt-3">
                                        Plan your trip around these dates to obtain ideal temperatures, lower accommodation fares, or catch local festive events.
                                    </p>
                                </div>

                            </div>

                            {/* Top Attractions List */}
                            <div className="space-y-3">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Top Highlight Attractions</h4>
                                <div className="space-y-2">
                                    {selectedGuide.topAttractions.map((att, idx) => (
                                        <div key={idx} className="bg-slate-950/30 rounded-xl p-3 border border-slate-850/50 flex justify-between items-center text-xs">
                                            <div>
                                                <span className="font-bold text-slate-150">{att.name}</span>
                                                <span className="text-[10px] text-slate-500 ml-2 bg-slate-800 px-2 py-0.5 rounded capitalize">
                                                    {att.category}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1 text-slate-400">
                                                <Star className="w-3.5 h-3.5 text-yellow-405 fill-current" />
                                                {att.rating}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Call to action: start planning */}
                            <div className="pt-4 border-t border-slate-850 flex flex-col sm:flex-row gap-3 sm:justify-between sm:items-center">
                                <p className="text-xs text-slate-400">
                                    Ready to book this destination? Design itineraries with co-travelers now.
                                </p>
                                <button
                                    onClick={() => handleStartPlanning(selectedGuide.name + ', ' + selectedGuide.country)}
                                    className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-5 rounded-lg text-xs font-bold transition shadow-md flex items-center justify-center gap-2"
                                >
                                    <Navigation className="w-3.5 h-3.5" />
                                    Plan Trip Here
                                    <ArrowRight className="w-3 h-3" />
                                </button>
                            </div>

                        </div>
                    ) : (
                        <div className="rounded-2xl border border-slate-700 bg-slate-900/40 p-12 text-center flex flex-col items-center justify-center gap-3">
                            <Compass className="w-12 h-12 text-slate-500 animate-pulse" />
                            <h3 className="text-lg font-bold text-slate-205">Select a Destination</h3>
                            <p className="text-xs text-slate-500 max-w-[280px]">
                                Choose an international search target from the list on the left side to load its climate and spotlights.
                            </p>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default DestinationsExplorerPage;
