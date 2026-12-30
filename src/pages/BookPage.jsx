import React, { useState } from 'react';
import { ArrowLeft, MapPin, Loader2 } from 'lucide-react';
import BookingForm from '../components/BookingForm.jsx';

export default function BookPage({ services, areas, prefillService, prefillArea, navigate }) {
  const [locText, setLocText] = useState('');
  const [locLoading, setLocLoading] = useState(false);
  const [locMsg, setLocMsg] = useState('');

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setLocMsg('Geolocation is not supported on this device — please choose your Dubai area below.');
      return;
    }
    setLocLoading(true);
    setLocMsg('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`;
        setLocText(coords);
        setLocMsg(`Location captured: ${coords}. Please select your Dubai community below as well.`);
        setLocLoading(false);
      },
      () => {
        setLocMsg('Location permission skipped — please select your Dubai area manually.');
        setLocLoading(false);
      },
      { timeout: 8000 }
    );
  };

  return (
    <div className="bg-white min-h-[75vh]">
      <section className="bg-[#0C1B33] text-white pt-14 pb-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <button type="button" onClick={() => navigate('/')} className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 hover:text-sky-200 mb-5">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl">Book a Technician in Dubai</h1>
          <p className="mt-3 text-slate-300 text-sm sm:text-base max-w-2xl">
            Fill in your details below — your booking saves directly to our live Admin Panel and prepares a ready WhatsApp message.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3">
            <button
              type="button"
              onClick={detectLocation}
              disabled={locLoading}
              className="px-5 h-11 rounded-full bg-white/12 hover:bg-white/22 border border-white/25 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {locLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4 text-sky-300" />}
              {locLoading ? 'Detecting location...' : 'Click here to detect your location'}
            </button>
            {locMsg && <span className="text-xs text-sky-200">{locMsg}</span>}
          </div>
          {locText && <div className="mt-2 text-[11px] text-slate-400">Saved GPS pin: {locText}</div>}
        </div>
      </section>

      <BookingForm
        services={services}
        areas={areas}
        prefillService={prefillService}
        prefillArea={prefillArea}
        navigate={navigate}
      />
    </div>
  );
}
