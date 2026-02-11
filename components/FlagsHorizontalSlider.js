import { View, Text, Image } from 'react-native'
import React, { useEffect, useState } from 'react'
import { GlobalContext } from '../data/GlobalContext';
import { FlatList } from 'react-native-gesture-handler';
import { getCountries, getCountryflagUrl, getEvents } from '../functions';
import Pressable from 'react-native/Libraries/Components/Pressable/Pressable';
import { ActivityIndicator } from 'react-native-paper';
import COLORS from "../colors";
import Ionicons from '@expo/vector-icons/Ionicons';
import { useCountriesStore, useEventsStore } from '../data/AppStores';
import SafeImage from './SafeImage';

export default function FlagsHorizontalSlider() {
  const {countries,setCountries} = useCountriesStore();
  const {events,setEvents,selectedEvent,setSelectedEvent} = useEventsStore();
  
  useEffect(() => {
    if(!countries.length && !events.length)
    {
      console.log("fetching countries and events");
      getCountries().then((countries) => {
          setCountries(countries);
          console.log("fetching events");
          getEvents().then((events) => {
              setEvents([{
                id:9999,
                name:"Season",
              } ,...events]);
              setSelectedEvent(events[1]);
          });
      });
    }
  },[]);
 
  const TournamentBox = ({ item,index }) => {
    return (
      <Pressable
        style={{
          paddingVertical: 10,
          paddingHorizontal:10,
          flex: 1,
          height: 50,
          width: 65,
          marginRight: 5,
          marginVertical: 15,
          justifyContent: "center",
          alignItems: "center",
          borderWidth: (selectedEvent.id === item.id ? 1 : 0),
          borderRadius:5,
          borderColor:
          (selectedEvent.id === item.id ? COLORS.sand : "transparent"),
        }}
        onPress={() => {
          setSelectedEvent(item);
          //updateGlobals({...globals, selectedEvent: item});
        }}
      >
        {index ? (
          <>
            <SafeImage
              style={{ width: "100%", height: "100%" }}
              source={{ uri: getCountryflagUrl(countries, item.country) }}
            />
            <Text
              style={{
                fontSize: 10,
                color: COLORS.sand,
                fontFamily: "Gobold-Bold-Italic",
                marginTop: 5,
              }}
            >
              {item.shortCode}
            </Text>
          </>
        ) : (
          <View style={{marginTop:-5}}>
            <Ionicons name="calendar" size={35} color={COLORS.sand} />
            <Text
              style={{
                fontSize: 10,
                color: COLORS.sand,
                fontFamily: "Gobold-Bold-Italic",
              }}
            >
              Season
            </Text>
          </View>  
        )}
      </Pressable>
    );
  };
  if(countries.length && events.length)
  {
  return (<FlatList 
    data={events}
    renderItem={TournamentBox}
    keyExtractor={(item) => item.id}
    horizontal={true}
    showsHorizontalScrollIndicator={false}
    />);
  }
  else 
  {
    return <ActivityIndicator size="large" color={COLORS.sand} />
  }
}