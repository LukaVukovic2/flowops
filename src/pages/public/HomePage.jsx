import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Ticket, 
  Bell, 
  HardDrive, 
  Settings, 
  TrendingUp,
  Shield
} from 'lucide-react';
import { PublicNavbar } from '../../components/layout';

/**
 * HomePage - Javna početna stranica vidljiva gostujućim korisnicima
 * Prikazuje informacije o FlowOps platformi i poziva na registraciju
 */
function HomePage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: Ticket,
      title: 'Upravljanje tiketima',
      description: 'Kreirajte i pratite IT tikete za brzo rješavanje problema i zahtjeva.',
      color: 'text-blue-400'
    },
    {
      icon: Bell,
      title: 'Objave i obavijesti',
      description: 'Pratite važne najave, održavanja i prekide IT usluga u realnom vremenu.',
      color: 'text-purple-400'
    },
    {
      icon: HardDrive,
      title: 'Upravljanje IT imovinom',
      description: 'Evidencija i praćenje hardvera, softvera i mrežne opreme organizacije.',
      color: 'text-green-400'
    },
    {
      icon: Settings,
      title: 'Workflow automatizacija',
      description: 'Automatizacija ponavljajućih IT operacija pomoću pametnih pravila.',
      color: 'text-orange-400'
    },
    {
      icon: TrendingUp,
      title: 'Nadzorna ploča',
      description: 'Pregled svih IT operacija na jednom mjestu s statistikama u realnom vremenu.',
      color: 'text-cyan-400'
    },
    {
      icon: Shield,
      title: 'Kontrola pristupa',
      description: 'Sigurnosni sustav s četiri razine korisničkih uloga i dozvola.',
      color: 'text-red-400'
    }
  ];

  const userRoles = [
    {
      title: 'Registrirani korisnik',
      description: 'Kreirajte tikete za IT probleme i pratite njihov status.',
      features: ['Kreiranje tiketa', 'Pregled svojih tiketa', 'Dodavanje komentara', 'Pregled objava']
    },
    {
      title: 'Tehničar',
      description: 'Rješavajte tikete, upravljajte objavama i IT imovinom.',
      features: ['Rješavanje tiketa', 'Upravljanje objavama', 'Upravljanje imovinom', 'Praćenje statusa']
    },
    {
      title: 'Administrator',
      description: 'Puni pristup svim funkcijama i postavkama sustava.',
      features: ['Upravljanje korisnicima', 'Workflow pravila', 'Logovi aktivnosti', 'Postavke sustava']
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header Navigation */}
      <PublicNavbar />

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl sm:text-6xl font-bold text-white mb-6">
            IT operacije i automatizacija
          </h1>
          <p className="text-xl text-slate-300 mb-10 max-w-3xl mx-auto">
            FlowOps je moderna platforma za centralizirano upravljanje IT operacijama,
            praćenje tiketa, upravljanje imovinom i automatizaciju procesa.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/register')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-all transform hover:scale-105 shadow-lg"
            >
              Započni besplatno
            </button>
            <button
              onClick={() => navigate('/announcements')}
              className="bg-slate-700 hover:bg-slate-600 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-all transform hover:scale-105 shadow-lg"
            >
              Pogledaj objave
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-800/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Ključne funkcionalnosti</h2>
            <p className="text-xl text-slate-300">
              Sve što je potrebno za učinkovito upravljanje IT operacijama
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-slate-800/50 backdrop-blur-sm p-8 rounded-xl border border-slate-700 hover:border-blue-500/50 transition-all transform hover:scale-105"
              >
                <feature.icon className={`w-12 h-12 ${feature.color} mb-4`} />
                <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
                <p className="text-slate-300">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* User Roles Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Uloge i Mogućnosti</h2>
            <p className="text-xl text-slate-300">
              Sustav prilagođen različitim korisničkim potrebama
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {userRoles.map((role, index) => (
              <div
                key={index}
                className="bg-slate-800/50 backdrop-blur-sm p-8 rounded-xl border border-slate-700"
              >
                <h3 className="text-2xl font-semibold text-white mb-3">{role.title}</h3>
                <p className="text-slate-300 mb-6">{role.description}</p>
                <ul className="space-y-3">
                  {role.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center text-slate-300">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Spremni za početak?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Registrirajte se besplatno i započnite s upravljanjem vašim IT operacijama danas.
          </p>
          <button
            onClick={() => navigate('/register')}
            className="bg-white hover:bg-gray-100 text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold transition-all transform hover:scale-105 shadow-lg"
          >
            Kreirajte račun sada
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="border-t border-slate-800 pt-8 text-center">
            <div>
              <div className="space-x-2 mb-4">
                <span className="text-xl font-bold text-white">FlowOps</span>
                <p className="text-slate-400 text-sm">
                  Moderna platforma za IT operacije i automatizaciju workflow-a.
                </p>
              </div>
              <div>
                <p className="text-slate-400 text-sm">
                  © 2026 FlowOps
                </p>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default HomePage;
