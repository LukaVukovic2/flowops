/**
 * Responsive Design Example Page
 * Demonstrates responsive layout components
 * Requirements: 13.1, 13.2, 13.3, 13.4, 13.6, 13.7, 13.9
 */

import React, { useState } from 'react';
import { ResponsiveContainer, ResponsiveGrid, FormLayout } from '../../components/layout';
import { Button, Input, Select, Card } from '../../components/common';

const ResponsiveExample = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    role: '',
  });

  const roleOptions = [
    { value: 'Posjetitelj', label: 'Posjetitelj' },
    { value: 'Registrirani_Korisnik', label: 'Registrirani Korisnik' },
    { value: 'Tehničar', label: 'Tehničar' },
    { value: 'Administrator', label: 'Administrator' },
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
  };

  return (
    <ResponsiveContainer maxWidth="2xl">
      <div className="py-6 md:py-8 lg:py-12">
        {/* Page Header */}
        <div className="mb-6 md:mb-8">
          <h1 className="text-responsive-lg font-bold text-neutral-50 mb-2">
            Responsive Design Example
          </h1>
          <p className="text-responsive-sm text-neutral-400">
            Demonstracija responzivnog dizajna s prijelomnim točkama za mobitel, tablet i desktop
          </p>
        </div>

        {/* Responsive Grid Section */}
        <section className="mb-8 md:mb-12">
          <h2 className="text-responsive-base font-semibold text-neutral-50 mb-4">
            Responsive Grid (3 Columns)
          </h2>
          <ResponsiveGrid columns={3} gap="medium">
            <Card variant="primary" padding="medium">
              <h3 className="text-lg font-semibold text-primary-400 mb-2">
                Mobile (375px)
              </h3>
              <p className="text-sm text-neutral-300">
                1 kolona - kartice popunjavaju punu širinu
              </p>
            </Card>
            <Card variant="success" padding="medium">
              <h3 className="text-lg font-semibold text-green-400 mb-2">
                Tablet (768px)
              </h3>
              <p className="text-sm text-neutral-300">
                2 kolone - kartice prikazane u parovima
              </p>
            </Card>
            <Card variant="info" padding="medium">
              <h3 className="text-lg font-semibold text-blue-400 mb-2">
                Desktop (1920px)
              </h3>
              <p className="text-sm text-neutral-300">
                3 kolone - sve kartice u jednom redu
              </p>
            </Card>
          </ResponsiveGrid>
        </section>

        {/* Responsive Form Section */}
        <section className="mb-8 md:mb-12">
          <h2 className="text-responsive-base font-semibold text-neutral-50 mb-4">
            Responsive Form Layout
          </h2>
          <Card padding="medium">
            <form onSubmit={handleSubmit}>
              <FormLayout columns={1} gap="medium">
                <div>
                  <h3 className="text-base font-medium text-neutral-50 mb-4">
                    Osnovni podaci
                  </h3>
                  <FormLayout columns={2} gap="medium">
                    <Input
                      label="Ime"
                      name="firstName"
                      placeholder="Unesite ime"
                      value={formData.firstName}
                      onChange={handleChange}
                      required
                    />
                    <Input
                      label="Prezime"
                      name="lastName"
                      placeholder="Unesite prezime"
                      value={formData.lastName}
                      onChange={handleChange}
                      required
                    />
                  </FormLayout>
                </div>

                <Input
                  label="Email"
                  name="email"
                  type="email"
                  placeholder="vasa.adresa@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />

                <Select
                  label="Uloga"
                  name="role"
                  options={roleOptions}
                  placeholder="Odaberite ulogu"
                  value={formData.role}
                  onChange={handleChange}
                  required
                />

                <div className="flex flex-col md:flex-row gap-3 md:gap-4 pt-4">
                  <Button type="submit" variant="primary" fullWidth>
                    Spremi
                  </Button>
                  <Button type="button" variant="outline" fullWidth>
                    Odustani
                  </Button>
                </div>
              </FormLayout>
            </form>
          </Card>
        </section>

        {/* Touch-Friendly Elements Section */}
        <section className="mb-8 md:mb-12">
          <h2 className="text-responsive-base font-semibold text-neutral-50 mb-4">
            Touch-Friendly Elements (Min 44px)
          </h2>
          <ResponsiveGrid columns={2} gap="medium">
            <Card padding="medium">
              <h3 className="text-base font-medium text-neutral-50 mb-3">
                Gumbi
              </h3>
              <div className="space-y-3">
                <Button variant="primary" fullWidth>
                  Primarni gumb
                </Button>
                <Button variant="secondary" fullWidth>
                  Sekundarni gumb
                </Button>
                <Button variant="outline" fullWidth>
                  Obrisani gumb
                </Button>
              </div>
            </Card>

            <Card padding="medium">
              <h3 className="text-base font-medium text-neutral-50 mb-3">
                Varijante kartica
              </h3>
              <div className="space-y-2">
                <Card variant="success" padding="small">
                  <p className="text-sm text-neutral-50">Uspješna operacija</p>
                </Card>
                <Card variant="warning" padding="small">
                  <p className="text-sm text-neutral-50">Upozorenje</p>
                </Card>
                <Card variant="danger" padding="small">
                  <p className="text-sm text-neutral-50">Greška</p>
                </Card>
              </div>
            </Card>
          </ResponsiveGrid>
        </section>

        {/* Mobile/Desktop Visibility */}
        <section className="mb-8 md:mb-12">
          <h2 className="text-responsive-base font-semibold text-neutral-50 mb-4">
            Kontrola vidljivosti
          </h2>
          <ResponsiveGrid columns={2} gap="medium">
            <Card padding="medium" variant="info">
              <div className="show-mobile">
                <h3 className="text-base font-medium text-neutral-50 mb-2">
                  📱 Vidljivo samo na mobitelu
                </h3>
                <p className="text-sm text-neutral-300">
                  Ovaj sadržaj je vidljiv samo ispod 768px širine
                </p>
              </div>
            </Card>

            <Card padding="medium" variant="success">
              <div className="hide-mobile">
                <h3 className="text-base font-medium text-neutral-50 mb-2">
                  💻 Vidljivo samo na tabletu/desktopu
                </h3>
                <p className="text-sm text-neutral-300">
                  Ovaj sadržaj je vidljiv samo iznad 768px širine
                </p>
              </div>
            </Card>
          </ResponsiveGrid>
        </section>

        {/* Responsive Typography */}
        <section>
          <h2 className="text-responsive-base font-semibold text-neutral-50 mb-4">
            Responzivna tipografija
          </h2>
          <Card padding="medium">
            <h1 className="text-responsive-lg font-bold text-neutral-50 mb-3">
              Veliki naslov (text-responsive-lg)
            </h1>
            <p className="text-responsive-base text-neutral-300 mb-3">
              Normalni tekst koji se prilagođava veličini ekrana (text-responsive-base). 
              Ovaj tekst je veći na tablet i desktop uređajima.
            </p>
            <p className="text-responsive-sm text-neutral-400">
              Mali tekst za dodatne informacije (text-responsive-sm).
            </p>
          </Card>
        </section>

        {/* Testing Instructions */}
        <div className="mt-8 md:mt-12 p-4 md:p-6 bg-neutral-800 border border-neutral-700 rounded-lg">
          <h3 className="text-base font-semibold text-neutral-50 mb-3">
            Testiranje responzivnog dizajna
          </h3>
          <ul className="space-y-2 text-sm text-neutral-300">
            <li>• Testirajte na mobilnom uređaju (375px širina)</li>
            <li>• Testirajte na tabletu (768px širina)</li>
            <li>• Testirajte na desktopu (1920px širina)</li>
            <li>• Provjerite da nema horizontalnog skrolanja</li>
            <li>• Svi gumbi trebaju biti lakši za dodir (44px minimum)</li>
            <li>• Forme se slažu vertikalno na mobitelu</li>
          </ul>
        </div>
      </div>
    </ResponsiveContainer>
  );
};

export default ResponsiveExample;
