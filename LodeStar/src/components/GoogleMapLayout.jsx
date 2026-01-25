import React from 'react';
import MapView from './mapview';

export default function GoogleMapLayout() {
  return (
    <div className="bg-white rounded-lg shadow-xl overflow-hidden">
      <div className="p-4 bg-gray-100 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-800">Google Maps View</h2>
      </div>
      <div className="h-[600px]">
        <MapView />
      </div>
    </div>
  );
}




