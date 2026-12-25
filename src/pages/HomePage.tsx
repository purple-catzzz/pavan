import React from 'react';
import { DotMatrixHandsHero } from '../components/DotMatrixHandsHero';
import { useStore } from '../context/StoreContext';

export const HomePage: React.FC = () => {
  const { navigate, currentUser, openLogin } = useStore();

  const handleEnterBuyer = () => {
    navigate('cars');
  };

  const handleEnterSeller = () => {
    if (currentUser?.role === 'seller') {
      navigate('seller');
    } else {
      openLogin({
        role: 'seller',
        message: 'Sign in with a Seller account to open the Seller Portal and upload deals.',
        returnTo: 'seller',
      });
    }
  };

  return (
    <DotMatrixHandsHero
      onEnterBuyer={handleEnterBuyer}
      onEnterSeller={handleEnterSeller}
    />
  );
};
