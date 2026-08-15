import React from 'react';

interface TripOptionProps {
  title: string;
  buttonText: string;
  onClick?: () => void;
}

const TripOption: React.FC<TripOptionProps> = ({ title, buttonText, onClick }) => (
  <div className="text-center hover:scale-105 transition-transform duration-200 cursor-pointer" onClick={onClick}>
    <h3 className="text-xl font-semibold mb-2">{title}</h3>
    <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition">
      {buttonText}
    </button>
  </div>
);

export default TripOption;
