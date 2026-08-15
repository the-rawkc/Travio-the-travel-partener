import React from 'react';

interface TripCardProps {
  title: string;
  description: string;
  backgroundImage: string;
  buttonText: string;
  onClick?: () => void;
}

const TripCard: React.FC<TripCardProps> = ({
  title,
  description,
  backgroundImage,
  buttonText,
  onClick,
}) => (
  <div
    className="trip-card relative overflow-hidden rounded-lg flex flex-col justify-end p-6 h-[300px] bg-cover bg-center cursor-pointer hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 group"
    style={{ backgroundImage: `url(${backgroundImage})` }}
    onClick={onClick}
  >
    {/* Dark screen overlay */}
    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-0"></div>

    <div className="relative z-10 text-white flex flex-col gap-2">
      <h3 className="text-2xl font-bold tracking-tight">{title}</h3>
      <p className="text-sm text-slate-200 line-clamp-2">{description}</p>
      <button className="self-start mt-2 bg-blue-600 text-white font-medium text-sm px-4 py-2 rounded-md hover:bg-blue-700 transition">
        {buttonText}
      </button>
    </div>
  </div>
);

export default TripCard;
