import { View, Text } from 'react-native'
import React, { useEffect, useState } from 'react'
import Pressable from 'react-native/Libraries/Components/Pressable/Pressable';
import COLORS from '../colors';
import JoinedManagersTab from './JoinedManagersTab';
import GenderPicksTab from './GenderPicksTab';
import functions from 'firebase/functions';
import LeagueManagerTeamTab from './LeagueManagerTeamTab';
import { useEventsStore } from '../data/AppStores';

export default function UserEventTabsContainer({ leagueDetails }) {
  const { leagueId, leagueName, leaguePicture, inviteCode, commissoner, registrationStatus } = leagueDetails;
  const { events, setEvents, selectedEvent, setSelectedEvent } = useEventsStore();
  const [leagueCompleted, setLeagueCompleted] = useState(false);

  const isLeagueRegistrationRunning = () => {
    //if registration status not defined or closed it means league is running
    if (!registrationStatus) return 'closed';
    return registrationStatus;
  }
  let tabItems = [
    { id: 1, item: "League" },
    { id: 2, item: selectedEvent.id === 9999 ? "WSL MEN" : "Team" },
    { id: 3, item: selectedEvent.id === 9999 ? "WSL WOMEN" : "Athletes" },
  ];
  const [selectedTab, setSelectedTab] = useState(1);
  const TabsList = tabItems.map(({ id, item }) => (
    <Pressable
      key={id}
      onPress={() => setSelectedTab(id)}
      style={{
        borderBottomColor: selectedTab == id ? COLORS.burgundy : "transparent",
        borderBottomWidth: selectedTab == id ? 5 : 3,
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text
        style={{
          padding: 10,
          fontWeight: "500",
          fontSize: 15,
          fontFamily: "Gobold-Bold-Italic",
          textTransform: "uppercase",
          color: COLORS.sand,
        }}
      >
        {item}
      </Text>
    </Pressable>
  ));
  const Tabs = () => {
    return (
      <View
        style={{
          position: "relative",
          flexDirection: "row",
          justifyContent: "space-between",
          marginHorizontal: 20,
        }}
      >
        {TabsList}
        <View
          style={{
            borderBottomWidth: 2,
            borderBottomColor: COLORS.sand,
            height: 1,
            width: "100%",
            position: "absolute",
            top: 42,
            zIndex: -1
          }}
        >

        </View>
      </View>
    );
  };
  const TabContent = () => {
    if (selectedTab == 1) {
      return (
        <JoinedManagersTab leagueDetails={leagueDetails} />
      );
    }
    else {
      // if(leagueCompleted) 
      //   return <LeagueManagerTeamTab leagueDetails={leagueDetails}/>;

      let gender = selectedTab == 2 ? "M" : "F";
      return <GenderPicksTab leagueDetails={leagueDetails} gender={gender} />;
    }

  };
  return (
    <View>
      <Tabs />
      <TabContent />
    </View>
  )
}