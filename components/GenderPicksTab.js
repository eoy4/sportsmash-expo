import { View, Text, FlatList, TouchableOpacity, Image } from 'react-native'
import React from 'react'
import { useEffect } from 'react';
import { useState } from 'react';
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { auth, db } from '../config/firebaseConfig';
import COLORS from '../colors';
import { getCountryflagUrl, getSurferDetails } from '../functions';
import { useCountriesStore, useEventsStore } from '../data/AppStores';
import SafeImage from './SafeImage';

export default function GenderPicksTab({ leagueDetails, gender }) {
  const [genderPicks, setGenderPicks] = useState([]);
  const { countries } = useCountriesStore();
  const { leagueId, leagueName, leaguePicture, inviteCode, commissoner } = leagueDetails;
  const { selectedEvent } = useEventsStore();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const userid = auth.currentUser.uid;

    let q = null;
    if (selectedEvent.id === 9999) {

      q = query(collection(db, "picks"), where("leagueId", "==", leagueId), where("userid", "==", userid));
    }
    else {
      q = query(collection(db, "picks"), where("leagueId", "==", leagueId), where("eventId", "==", selectedEvent.id), where("userid", "==", userid));
    }

    const unsubscribe = onSnapshot(q, async (querySnapshot) => {
      setLoading(true);
      let tempPicks = [];
      for (const doc of querySnapshot.docs) {
        try {
          let surferDetails = await getSurferDetails(doc.data().surferId);
          if (doc.data().pickGender === gender)
            tempPicks.push({ pickId: doc.id, ...doc.data(), surferDetails });

        } catch (error) {

        }
      }
      setGenderPicks(tempPicks);
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, [leagueId, selectedEvent.id]);

  const PicksList = () => {
    let PickItem = ({ item }) => {

      const { surferDetails: { firstName, lastName, profilePic, country } } = item;
      return (
        <View
          style={{
            height: 75,
            width: "100%",
            borderRadius: 22,
            justifyContent: "center",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >

            <TouchableOpacity style={{ flexDirection: "row" }} onPress={() => {
              // navigation.navigate("ManagerDetail", {
              //   manager: item,
              // })
            }}
            >
              <View style={{ position: "relative" }}>
                <SafeImage
                  style={{ width: 60, height: 60, borderRadius: 30 }}
                  source={{ uri: profilePic }}
                />
                {/* <View
                  style={{
                    position: "absolute",
                    right: -7,
                    top: -5,
                    backgroundColor: COLORS.orange,
                    borderRadius: "50%",
                    height: 30,
                    width: 30,
                    justifyContent: "center",
                    alignItems: "center",
                    borderColor: COLORS.white,
                    borderWidth: 3,
                  }}
                >
                  <Text style={{ color: COLORS.white }}>#1</Text>
                </View> */}
              </View>
              <View
                style={{
                  flexDirection: "column",
                  justifyContent: "center",
                  marginLeft: 15,
                }}
              >
                <Text
                  style={{
                    color: COLORS.darkblue,
                    fontSize: 14,
                    marginBottom: 5,
                    fontWeight: "500",
                    color: COLORS.sand,
                    fontFamily: "Gobold-Bold-Italic",
                  }}
                >
                  {firstName + " " + lastName}
                </Text>
                <SafeImage
                  style={{ width: 35, height: 20 }}
                  source={{ uri: getCountryflagUrl(countries, country) }}
                />
              </View>
            </TouchableOpacity>
          </View>
        </View>
      );
    };
    return (
      <FlatList
        data={genderPicks}
        renderItem={PickItem}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => item.pickId}
        style={{ height: "80%" }}
      />
    );
  };
  if (loading) {
    return (<View style={{ alignItems: 'center', justifyContent: 'center', marginTop: 200 }}>
      <Text style={{ color: 'white' }}>Please wait...</Text>
    </View>);
  }
  return (
    <View style={{ marginHorizontal: 20, paddingTop: 20 }}>
      <PicksList />
    </View>
  )
}