import { View, Text, FlatList, Pressable, Image } from 'react-native'
import React, { useEffect, useState } from 'react'
import COLORS from '../colors';
import { useEventsStore, useUserPicksStore } from '../data/AppStores';
import Ionicons from '@expo/vector-icons/Ionicons';
import { getLeagueEventUserPicks, removeUserPick } from '../functions';
import SafeImage from './SafeImage';

export default function MensPicksContainer({navigation,leagueId})  {
   
    const {userPicks,setUserPicks} = useUserPicksStore();
    const {selectedEvent} = useEventsStore();
    useEffect(() => {     
           if(leagueId && selectedEvent.id)
           {
            getLeagueEventUserPicks(leagueId,selectedEvent.id).then((userpicks) => {
                setUserPicks(userpicks);
            });
           }
    },[leagueId,selectedEvent.id]);
    const getUserPickForABox = (box) => {
      let pick = userPicks.filter((userPick) => userPick.pickGender == "M" && userPick.box == box);
      if (pick.length) return pick[0];
      return null;
    };
    const removeUserPickHandler = (pickId) => {
     
      removeUserPick(pickId).then((resp) => {
        //update user picks by reloading
        getLeagueEventUserPicks(leagueId, selectedEvent.id).then((res) => {
          setUserPicks(res);
        });
      });
    };
    const renderItem = ({ item, index }) => {
     let boxPick = getUserPickForABox(index + 1);
      if (boxPick) {
        return (
          <View
            style={{
              position: "relative",
              width: 80,
              height: 80,
              borderWidth: 1,
              borderColor: "#D9D9D9",
              backgroundColor: COLORS.darkblue,
              justifyContent: "center",
              alignItems: "center",
              borderRadius: 6,
              margin: 10,
            }}
          >
            <SafeImage
              style={{ width: "100%", height: "100%", borderRadius: 25 }}
              source={{ uri: boxPick.surferDetails.profilePic }}
            />
            <Pressable
              style={{
                position: "absolute",
                right: -5,
                top: -5,
                borderRadius: "50%",
                backgroundColor: COLORS.darkred,
              }}
              onPress={() => removeUserPickHandler(boxPick.pickId)}
            >
              <Ionicons
                name="close-outline"
                size={18}
                style={{ color: COLORS.sand }}
              />
            </Pressable>
          </View>
        );
      } else {
        return (
          <Pressable
            onPress={() => {
              navigation.navigate("AtheleteSelection", {
                box: index + 1,
                pickgender: "M",
                leagueId,
                eventid: selectedEvent.id,
                eventName: selectedEvent.name,
              });
            }}
            style={{
              width: 80,
              height: 80,
              borderWidth: 1,
              borderColor: "#D9D9D9",
              backgroundColor: COLORS.lightgreen,
              justifyContent: "center",
              alignItems: "center",
              borderRadius: 6,
              margin: 10,
            }}
          >
            <Ionicons
              name="add-outline"
              size={25}
              style={{ color: COLORS.sand }}
            />
          </Pressable>
        );
      }
    };
    return (
      <View style={{ marginHorizontal: 15, marginTop: 5 }}>
        <Text
          style={{
            fontWeight: "500",
            fontSize: 14,
            textAlign: "center",
            fontFamily: "Gobold-Bold-Italic",
            color: COLORS.sand,
            textTransform: "uppercase",
          }}
        >
          Men
        </Text>
        <View style={{ height: 203, width: "100%", alignItems: "center" }}>
          <FlatList
            key={selectedEvent?.eventNumber>=6?"2":"3"}
            scrollEnabled={false}
            data={selectedEvent?.eventNumber>=6 ? [1, 2, 3, 4] : [1, 2, 3, 4, 5, 6]}
            //data={userPicks}
            renderItem={renderItem}
            numColumns={selectedEvent?.eventNumber>=6 ?2:3}
            showsVerticalScrollIndicator={false}
            keyExtractor={(item, index) => index.toString()}
          />
        </View>
      </View>
    );
  };