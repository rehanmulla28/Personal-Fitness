import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import Home from '../../pages/public/Home';
import BookingFlow from '../../pages/public/BookingFlow';
import { supabase } from '@/src/lib/supabase';
import type { TrainerSettings } from '@/src/types';

export default function PublicLayout({ currentPath }: { currentPath: string }) {
  const [settings, setSettings] = React.useState<TrainerSettings | null>(null);

  React.useEffect(() => {
    supabase
      .from('trainer_settings')
      .select('*')
      .single()
      .then(({ data }) => setSettings(data));
  }, []);

  const renderContent = () => {
    if (currentPath === '#/book') {
      return <BookingFlow settings={settings} />;
    }
    return <Home settings={settings} />;
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        {renderContent()}
      </main>
      <Footer settings={settings} />
    </div>
  );
}
