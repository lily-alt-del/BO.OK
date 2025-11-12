import React, { useEffect, useState } from 'react';
import { getProfile, logout } from '../utils/auth';
import Head from '../components/Head';
import Capa from '../components/Capa';
import Paralax from '../components/Paralax';
import Footer from '../components/Footer';

export default function Home() {
  const [profile, setProfile] = useState(null);
  
  useEffect(() => {
    getProfile().then(setProfile).catch(() => {});
  }, []);
  const handleLogout = () => {
    logout();
    window.location.href = '/login'; 
  };

  return (
    <div className="flex flex-col min-h-screen"> 
    
      <Head profile={profile} handleLogout={handleLogout} /> 

      <main className="flex-grow">
        <Capa />
        <Paralax />
      </main>
      
      <Footer />

    </div>
  );
}