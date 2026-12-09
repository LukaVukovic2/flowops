import React, { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, User, Tag } from 'lucide-react';
import { getPublicAnnouncements } from '../../services/announcementService';
import { formatDate } from '../../utils/dateFormatter';
import { PublicNavbar } from '../../components/layout';

/**
 * PublicAnnouncementsPage - Javna stranica za pregled objava
 * Vidljiva gostujućim korisnicima bez potrebe za prijavom
 */
function PublicAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const loadAnnouncements = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getPublicAnnouncements({ isPublished: true });
      const announcementsArray = response.data || response.announcements || response;
      setAnnouncements(Array.isArray(announcementsArray) ? announcementsArray : []);
    } catch (err) {
      console.error('Error loading public announcements:', err);
      setError('Greška pri učitavanju objava. Molimo pokušajte ponovno.');
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (categoryName) => {
    const colors = {
      'Općenito': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      'Održavanje': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
      'Prekid': 'bg-red-500/20 text-red-400 border-red-500/30',
      'Ažuriranje': 'bg-green-500/20 text-green-400 border-green-500/30',
      'Sigurnost': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      'Novosti': 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
    };
    return colors[categoryName] || 'bg-gray-500/20 text-gray-400 border-gray-500/30';
  };

  if (selectedAnnouncement) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        {/* Header Navigation */}
        <PublicNavbar />

        {/* Announcement Detail */}
        <div className="max-w-4xl mx-auto px-4 py-8">
          <button
            onClick={() => setSelectedAnnouncement(null)}
            className="flex items-center text-slate-300 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Povratak na objave
          </button>

          <article className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 overflow-hidden">
            {selectedAnnouncement.imageUrl && (
              <img
                src={selectedAnnouncement.imageUrl}
                alt={selectedAnnouncement.title}
                className="w-full h-64 object-cover"
              />
            )}
            
            <div className="p-8">
              {/* Category Badge */}
              {selectedAnnouncement.category && (
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getCategoryColor(selectedAnnouncement.category.name)} mb-4`}>
                  <Tag className="w-3 h-3 mr-1" />
                  {selectedAnnouncement.category.name}
                </span>
              )}

              <h1 className="text-4xl font-bold text-white mb-4">
                {selectedAnnouncement.title}
              </h1>

              <div className="flex items-center space-x-6 text-sm text-slate-400 mb-6 pb-6 border-b border-slate-700">
                {selectedAnnouncement.author && (
                  <div className="flex items-center">
                    <User className="w-4 h-4 mr-2" />
                    {selectedAnnouncement.author.firstName} {selectedAnnouncement.author.lastName}
                  </div>
                )}
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-2" />
                  {formatDate(selectedAnnouncement.publishedAt || selectedAnnouncement.createdAt)}
                </div>
              </div>

              <div className="prose prose-invert max-w-none">
                <div className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {selectedAnnouncement.content}
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header Navigation */}
      <PublicNavbar />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">Objave i obavijesti</h1>
          <p className="text-xl text-slate-300">
            Pratite važne najave, održavanja i prekide IT usluga
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-900/20 border border-red-700 rounded-lg p-6 text-center">
            <p className="text-red-400">{error}</p>
            <button
              onClick={loadAnnouncements}
              className="mt-4 text-blue-400 hover:text-blue-300 font-medium"
            >
              Pokušaj ponovno
            </button>
          </div>
        )}

        {/* Announcements Grid */}
        {!loading && !error && announcements.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {announcements.map((announcement) => (
              <article
                key={announcement.id}
                onClick={() => setSelectedAnnouncement(announcement)}
                className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 overflow-hidden hover:border-blue-500/50 transition-all transform hover:scale-105 cursor-pointer"
              >
                {announcement.imageUrl && (
                  <img
                    src={announcement.imageUrl}
                    alt={announcement.title}
                    className="w-full h-48 object-cover"
                  />
                )}
                
                <div className="p-6">
                  {/* Category Badge */}
                  {announcement.category && (
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getCategoryColor(announcement.category.name)} mb-3`}>
                      <Tag className="w-3 h-3 mr-1" />
                      {announcement.category.name}
                    </span>
                  )}

                  <h2 className="text-xl font-semibold text-white mb-3 line-clamp-2">
                    {announcement.title}
                  </h2>

                  <p className="text-slate-300 text-sm mb-4 line-clamp-3">
                    {announcement.content}
                  </p>

                  <div className="flex items-center justify-between text-xs text-slate-400 pt-4 border-t border-slate-700">
                    {announcement.author && (
                      <div className="flex items-center">
                        <User className="w-3 h-3 mr-1" />
                        {announcement.author.firstName} {announcement.author.lastName}
                      </div>
                    )}
                    <div className="flex items-center">
                      <Calendar className="w-3 h-3 mr-1" />
                      {formatDate(announcement.publishedAt || announcement.createdAt)}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && announcements.length === 0 && (
          <div className="text-center py-20">
            <p className="text-slate-400 text-lg">
              Trenutno nema objavljenih objava.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default PublicAnnouncementsPage;
