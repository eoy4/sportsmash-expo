import { View, Text, TouchableOpacity } from 'react-native'
import React, { useEffect, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import FlagsHorizontalSlider from '../components/FlagsHorizontalSlider'
import Ionicons from '@expo/vector-icons/Ionicons';
import COLORS from '../colors';
import MensPicksContainer from '../components/MensPicksContainer';
import WomensPicksContainer from '../components/WomensPicksContainer';
import { useEventsStore } from '../data/AppStores';
import UserEventTabsContainer from '../components/UserEventTabsContainer';
import Pressable from 'react-native/Libraries/Components/Pressable/Pressable';
import TealBackground from '../components/TealBackground';

export default function NewLeagueDetail({ navigation, route }) {
  const { leagueId, leagueName, leaguePicture, inviteCode, commissoner } = route.params;
  const [isUpcomingEvent, setIsUpcomingEvent] = useState(true);
  const { selectedEvent } = useEventsStore();
  const BackButton = () => {
    return (<TouchableOpacity onPress={navigation.goBack}>
      <Ionicons name="arrow-back-outline" size={30}
        color={COLORS.sand} />
    </TouchableOpacity>)
  };

  const Header = () => {
    return (
      <View style={{ flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 20, alignItems: 'center' }}>
        <BackButton />
        <Text style={{
          fontSize: 20,
          color: COLORS.sand,
          fontFamily: "Gobold-Bold-Italic",
        }}>{leagueName}</Text>
        <View style={{ height: 20, width: 20 }}></View>
      </View>
    );
  }
  useEffect(() => {
    //if selectedEvent.status equal to Not started then set isUpcomingEvent to true
    if (['upcoming', 'not started'].includes(selectedEvent?.status?.toLowerCase())) {
      setIsUpcomingEvent(true);
    } else {
      setIsUpcomingEvent(false);
    }
  }, [selectedEvent]);
  return (
    <SafeAreaView style={{ position: 'relative', flex: 1, width: '100%' }}>
      <TealBackground>
        <Header />
        <View style={{ height: 100 }}>
          <FlagsHorizontalSlider />
        </View>
        {/* <Pressable onPress={()=>setIsUpcomingEvent(!isUpcomingEvent)} style={{marginBottom:20,alignItems:'center'}}>
        <Text style={{textAlign:'center',color:'orange',fontWeight:'bold',width:'50%'}}>Switch view mode</Text>
      </Pressable> */}
        <Text style={{
          fontSize: 20,
          color: COLORS.sand,
          fontFamily: "Gobold-Bold-Italic",
          textAlign: 'center',
          marginBottom: 10
        }}>
          {selectedEvent.name}
        </Text>
        {
          isUpcomingEvent ?
            (<>
              <MensPicksContainer navigation={navigation} leagueId={leagueId} />
              <WomensPicksContainer navigation={navigation} leagueId={leagueId} />
            </>) :
            (<UserEventTabsContainer leagueDetails={route.params} />)
        }
      </TealBackground>
    </SafeAreaView>
  )
}