import { useState } from 'react';
import { Practitioner } from '../types';
import { mockPractitioners } from '../data/Data';

export const usePractitioners = () => {
  const [practitioners] = useState<Practitioner[]>(mockPractitioners);

  const getPractitionerById = (id: string): Practitioner | undefined => {
    return practitioners.find(practitioner => practitioner.id === id);
  };

  return {
    practitioners,
    getPractitionerById
  };
};