/**
 * Form Components Example
 * Demonstrates usage of all reusable form components with Croatian labels
 * Requirements: 12.6, 15.2
 * 
 * This example showcases:
 * - Button with primary, secondary, and outline variants
 * - Input with validation error display
 * - Select for dropdowns
 * - Textarea for longer text input
 * - All components using Croatian labels
 */

import React, { useState } from 'react';
import Button from './Button';
import Input from './Input';
import Select from './Select';
import Textarea from './Textarea';

const FormComponentsExample = () => {
  const [formData, setFormData] = useState({
    ime: '',
    email: '',
    kategorija: '',
    opis: '',
  });

  const [errors, setErrors] = useState({});

  const kategorijeOpcije = [
    { value: 'hardver', label: 'Hardver' },
    { value: 'softver', label: 'Softver' },
    { value: 'mreža', label: 'Mreža' },
    { value: 'periferija', label: 'Periferija' },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Simple validation example
    const newErrors = {};
    if (!formData.ime) newErrors.ime = 'Ime je obavezno';
    if (!formData.email) newErrors.email = 'Email je obavezan';
    if (!formData.kategorija) newErrors.kategorija = 'Kategorija je obavezna';
    if (!formData.opis) newErrors.opis = 'Opis je obavezan';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    console.log('Forma je poslana:', formData);
    alert('Forma je uspješno poslana!');
  };

  const handleReset = () => {
    setFormData({
      ime: '',
      email: '',
      kategorija: '',
      opis: '',
    });
    setErrors({});
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-gray-900 rounded-lg">
      <h2 className="text-2xl font-bold text-white mb-6">
        Primjer Formi Komponenti
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Input Component Example */}
        <Input
          label="Ime i prezime"
          name="ime"
          type="text"
          placeholder="Unesite ime i prezime"
          value={formData.ime}
          onChange={handleChange}
          error={errors.ime}
          required
        />

        {/* Input Component with Email Type */}
        <Input
          label="Email adresa"
          name="email"
          type="email"
          placeholder="ime@primjer.com"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          required
        />

        {/* Select Component Example */}
        <Select
          label="Kategorija"
          name="kategorija"
          options={kategorijeOpcije}
          placeholder="Odaberi kategoriju"
          value={formData.kategorija}
          onChange={handleChange}
          error={errors.kategorija}
          required
        />

        {/* Textarea Component Example */}
        <Textarea
          label="Opis problema"
          name="opis"
          placeholder="Unesite detaljan opis problema..."
          rows={5}
          value={formData.opis}
          onChange={handleChange}
          error={errors.opis}
          required
        />

        {/* Button Components with Different Variants */}
        <div className="flex gap-3 flex-wrap">
          {/* Primary Button */}
          <Button
            type="submit"
            variant="primary"
            size="medium"
          >
            Pošalji
          </Button>

          {/* Secondary Button */}
          <Button
            type="button"
            variant="secondary"
            size="medium"
            onClick={handleReset}
          >
            Resetuj
          </Button>

          {/* Outline Button */}
          <Button
            type="button"
            variant="outline"
            size="medium"
            onClick={() => console.log('Otkaži kliknut')}
          >
            Otkaži
          </Button>
        </div>
      </form>

      {/* Additional Button Examples */}
      <div className="mt-8 pt-6 border-t border-gray-700">
        <h3 className="text-lg font-semibold text-white mb-4">
          Dodatni Primjeri Buttona
        </h3>
        
        <div className="space-y-4">
          {/* Different Sizes */}
          <div className="flex gap-3 items-center flex-wrap">
            <Button variant="primary" size="small">Mala</Button>
            <Button variant="primary" size="medium">Srednja</Button>
            <Button variant="primary" size="large">Velika</Button>
          </div>

          {/* Different Variants */}
          <div className="flex gap-3 flex-wrap">
            <Button variant="primary">Primarna</Button>
            <Button variant="secondary">Sekundarna</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="danger">Opasnost</Button>
            <Button variant="success">Uspjeh</Button>
          </div>

          {/* States */}
          <div className="flex gap-3 flex-wrap">
            <Button variant="primary" disabled>Onemogućena</Button>
            <Button variant="primary" loading>Učitavanje...</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormComponentsExample;
