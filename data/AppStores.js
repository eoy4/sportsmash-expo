import {create} from 'zustand';

const useUserPicksStore = create((set) => ({
  userPicks: [],
  setUserPicks: (newUserPicks) => set({ userPicks: newUserPicks }),
}));

const useCountriesStore = create((set) => ({
  countries: [],
  setCountries: (newCountries) => set({ countries: newCountries }),
}));

const useEventsStore = create((set) => ({
  events: [],
  setEvents: (newEvents) => set({ events: newEvents }),
  selectedEvent: {},
  setSelectedEvent: (newEvent) => set({ selectedEvent: newEvent }),
}));

export {useUserPicksStore,useCountriesStore,useEventsStore};