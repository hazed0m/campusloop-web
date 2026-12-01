import React, { useState } from 'react';
import { CreateEditEventModal } from './components/CreateEditEventModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { EventDetailModal } from './components/EventDetailModal';
import { Layout } from './components/Layout';
import { SearchModal } from './components/SearchModal';
import { AppProvider, useApp } from './context/AppContext';
import { AuthPage } from './pages/AuthPage';
import { EventsPage } from './pages/EventsPage';
import { FriendsPage } from './pages/FriendsPage';
import { GroupsPage } from './pages/GroupsPage';
import { MapPage } from './pages/MapPage';
import { MessagesPage } from './pages/MessagesPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProfilePage } from './pages/ProfilePage';
import { StoriesPage } from './pages/StoriesPage';
import type { EventResponse } from './types/api';

const AppShell: React.FC = () => {
  const {
    user,
    loadingAuth,
    activeTab,
    selectedEventId,
    setSelectedEventId,
    isCreateEventOpen,
    setIsCreateEventOpen,
    openCreateEventCoords,
    setOpenCreateEventCoords,
  } = useApp();

  const [editingEvent, setEditingEvent] = useState<EventResponse | null>(null);

  if (loadingAuth) {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--bg)] text-sm font-semibold text-[var(--text-secondary)]">
        Loading CampusLoop...
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <Layout>
      {activeTab === 'map' && <MapPage />}
      {activeTab === 'events' && <EventsPage />}
      {activeTab === 'groups' && <GroupsPage />}
      {activeTab === 'messages' && <MessagesPage />}
      {activeTab === 'stories' && <StoriesPage />}
      {activeTab === 'friends' && <FriendsPage />}
      {activeTab === 'notifications' && <NotificationsPage />}
      {activeTab === 'profile' && <ProfilePage />}

      <SearchModal />

      <EventDetailModal
        eventId={selectedEventId}
        onClose={() => setSelectedEventId(null)}
        onEdit={(ev) => {
          setSelectedEventId(null);
          setEditingEvent(ev);
          setIsCreateEventOpen(true);
        }}
      />

      <CreateEditEventModal
        open={isCreateEventOpen}
        editingEvent={editingEvent}
        initialCoords={openCreateEventCoords}
        onClose={() => {
          setIsCreateEventOpen(false);
          setEditingEvent(null);
          setOpenCreateEventCoords(null);
        }}
        onSaved={(ev) => {
          setSelectedEventId(ev.id);
        }}
      />
    </Layout>
  );
};

export function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;
