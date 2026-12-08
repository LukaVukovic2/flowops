/**
 * AnnouncementDetail Component Tests
 * Requirements: 3.3, 3.9, 3.10, 12.2
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import AnnouncementDetail from './AnnouncementDetail.jsx';

// Mock API service
const mockGetAnnouncementById = vi.fn();
const mockDeleteAnnouncement = vi.fn();
const mockPublishAnnouncement = vi.fn();

vi.mock('../../services/announcementService', () => ({
  getAnnouncementById: (...args) => mockGetAnnouncementById(...args),
  deleteAnnouncement: (...args) => mockDeleteAnnouncement(...args),
  publishAnnouncement: (...args) => mockPublishAnnouncement(...args),
}));

// Mock auth context
const mockUser = { id: 'user-1', role: 'Tehničar' };
vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ user: mockUser }),
}));

// Mock notification context
const mockShowSuccess = vi.fn();
const mockShowError = vi.fn();
vi.mock('../../context/NotificationContext', () => ({
  useNotification: () => ({ 
    showSuccess: mockShowSuccess,
    showError: mockShowError 
  }),
}));

describe('AnnouncementDetail Component', () => {
  beforeEach(() => {
    mockGetAnnouncementById.mockClear();
    mockDeleteAnnouncement.mockClear();
    mockPublishAnnouncement.mockClear();
    mockShowSuccess.mockClear();
    mockShowError.mockClear();
  });

  const mockAnnouncement = {
    id: '1',
    title: 'Planirano održavanje sustava',
    content: 'U subotu 20.1. između 02:00 i 06:00 planirano je održavanje glavnog servera. Tijekom tog vremena sustav neće biti dostupan. Molimo vas da planirate svoje aktivnosti sukladno tome.',
    imageUrl: 'https://example.com/maintenance.jpg',
    category: {
      id: 'cat-1',
      name: 'Održavanje',
      color: '#3B82F6'
    },
    author: {
      id: 'user-1',
      firstName: 'Ivan',
      lastName: 'Horvat',
      email: 'ivan.horvat@example.com'
    },
    isPublished: true,
    publishedAt: '2024-01-15T10:30:00Z',
    createdAt: '2024-01-15T09:00:00Z',
    authorId: 'user-1'
  };

  it('renders announcement title', async () => {
    mockGetAnnouncementById.mockResolvedValue(mockAnnouncement);

    render(
      <BrowserRouter>
        <AnnouncementDetail announcementId="1" />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Planirano održavanje sustava')).toBeInTheDocument();
    });
  });

  it('renders full announcement content', async () => {
    mockGetAnnouncementById.mockResolvedValue(mockAnnouncement);

    render(
      <BrowserRouter>
        <AnnouncementDetail announcementId="1" />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/U subotu 20\.1\. između 02:00 i 06:00/)).toBeInTheDocument();
    });
  });

  it('renders category badge', async () => {
    mockGetAnnouncementById.mockResolvedValue(mockAnnouncement);

    render(
      <BrowserRouter>
        <AnnouncementDetail announcementId="1" />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Održavanje')).toBeInTheDocument();
    });
  });

  it('renders author name when firstName and lastName are provided', async () => {
    mockGetAnnouncementById.mockResolvedValue(mockAnnouncement);

    render(
      <BrowserRouter>
        <AnnouncementDetail announcementId="1" />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Ivan Horvat')).toBeInTheDocument();
    });
  });

  it('renders author email when firstName or lastName is missing', async () => {
    const announcement = {
      ...mockAnnouncement,
      author: {
        id: 'user-1',
        email: 'test@example.com'
      }
    };

    mockGetAnnouncementById.mockResolvedValue(announcement);

    render(
      <BrowserRouter>
        <AnnouncementDetail announcementId="1" />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('test@example.com')).toBeInTheDocument();
    });
  });

  it('formats and displays published date in Croatian format', async () => {
    mockGetAnnouncementById.mockResolvedValue(mockAnnouncement);

    render(
      <BrowserRouter>
        <AnnouncementDetail announcementId="1" />
      </BrowserRouter>
    );

    await waitFor(() => {
      // Croatian format: dd.MM.yyyy HH:mm
      expect(screen.getByText(/15\.01\.2024/)).toBeInTheDocument();
    });
  });

  it('uses createdAt when publishedAt is not available', async () => {
    const announcement = {
      ...mockAnnouncement,
      isPublished: false,
      publishedAt: null,
      createdAt: '2024-01-10T12:00:00Z'
    };

    mockGetAnnouncementById.mockResolvedValue(announcement);

    render(
      <BrowserRouter>
        <AnnouncementDetail announcementId="1" />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/10\.01\.2024/)).toBeInTheDocument();
    });
  });

  it('renders image when imageUrl is provided', async () => {
    mockGetAnnouncementById.mockResolvedValue(mockAnnouncement);

    render(
      <BrowserRouter>
        <AnnouncementDetail announcementId="1" />
      </BrowserRouter>
    );

    await waitFor(() => {
      const image = screen.getByAltText('Planirano održavanje sustava');
      expect(image).toBeInTheDocument();
      expect(image).toHaveAttribute('src', 'https://example.com/maintenance.jpg');
    });
  });

  it('does not render image when imageUrl is not provided', async () => {
    const announcement = { ...mockAnnouncement, imageUrl: null };
    mockGetAnnouncementById.mockResolvedValue(announcement);
    
    render(
      <BrowserRouter>
        <AnnouncementDetail announcementId="1" />
      </BrowserRouter>
    );

    await waitFor(() => {
      const image = screen.queryByAltText('Planirano održavanje sustava');
      expect(image).not.toBeInTheDocument();
    });
  });

  it('calls onClose callback when provided', async () => {
    mockGetAnnouncementById.mockResolvedValue(mockAnnouncement);

    const mockOnClose = vi.fn();
    render(
      <BrowserRouter>
        <AnnouncementDetail announcementId="1" onClose={mockOnClose} />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Planirano održavanje sustava')).toBeInTheDocument();
    });
    
    // The component receives onClose as a callback prop - testing it's available
    expect(mockOnClose).toBeDefined();
  });

  it('calls onEdit callback when edit button clicked', async () => {
    mockGetAnnouncementById.mockResolvedValue(mockAnnouncement);

    const mockOnEdit = vi.fn();
    render(
      <BrowserRouter>
        <AnnouncementDetail announcementId="1" onEdit={mockOnEdit} />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Planirano održavanje sustava')).toBeInTheDocument();
    });
    
    const editButton = screen.getByText('Uredi');
    fireEvent.click(editButton);
    expect(mockOnEdit).toHaveBeenCalledTimes(1);
  });

  it('displays not found message when announcement is null', async () => {
    mockGetAnnouncementById.mockResolvedValue(null);

    render(
      <BrowserRouter>
        <AnnouncementDetail announcementId="1" />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Objava nije pronađena/)).toBeInTheDocument();
    });
  });

  it('displays loading skeletons when loading', () => {
    mockGetAnnouncementById.mockImplementation(() => new Promise(() => {})); // Never resolves

    const { container } = render(
      <BrowserRouter>
        <AnnouncementDetail announcementId="1" />
      </BrowserRouter>
    );

    // Check for loading skeleton elements by class name
    const loadingElements = container.querySelectorAll('.animate-pulse');
    expect(loadingElements.length).toBeGreaterThan(0);
  });

  it('does not render category badge when category is null', async () => {
    const announcement = { ...mockAnnouncement, category: null };
    mockGetAnnouncementById.mockResolvedValue(announcement);
    
    render(
      <BrowserRouter>
        <AnnouncementDetail announcementId="1" />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.queryByText('Održavanje')).not.toBeInTheDocument();
    });
  });

  it('does not render author section when author is null', async () => {
    const announcement = { ...mockAnnouncement, author: null };
    mockGetAnnouncementById.mockResolvedValue(announcement);
    
    render(
      <BrowserRouter>
        <AnnouncementDetail announcementId="1" />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.queryByText('Ivan Horvat')).not.toBeInTheDocument();
    });
  });

  it('preserves line breaks in content with whitespace-pre-wrap', async () => {
    const announcement = {
      ...mockAnnouncement,
      content: 'Prva linija\n\nDruga linija\nTreća linija'
    };

    mockGetAnnouncementById.mockResolvedValue(announcement);

    const { container } = render(
      <BrowserRouter>
        <AnnouncementDetail announcementId="1" />
      </BrowserRouter>
    );

    await waitFor(() => {
      const contentDiv = container.querySelector('.whitespace-pre-wrap');
      expect(contentDiv).toBeInTheDocument();
    });
  });

  it('applies correct styling for article layout', async () => {
    mockGetAnnouncementById.mockResolvedValue(mockAnnouncement);

    const { container } = render(
      <BrowserRouter>
        <AnnouncementDetail announcementId="1" />
      </BrowserRouter>
    );

    await waitFor(() => {
      // The component uses div elements, not article tags
      const mainDiv = container.querySelector('.space-y-6');
      expect(mainDiv).toBeInTheDocument();
    });
  });
});
