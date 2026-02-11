import { View, Text, SafeAreaView, TouchableOpacity, Image } from 'react-native'
import React, { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import COLORS from '../colors'
import TabContainer from './TabContainer';
import SafeImage from '../components/SafeImage';

export default function LeagueDetail({ route, navigation }) {
  const [isTopFiveLocked, setIsTopFiveLocked] = useState(true);
  const [showExpandedTournaments, setShowExpandedTournaments] = useState(false);
  const { leagueId, leagueName, leaguePicture, inviteCode, commissoner } = route.params;

  const BackButton = () => {
    return (<TouchableOpacity onPress={navigation.goBack}>
      <Ionicons name="arrow-back-outline" size={30}
        color={COLORS.sand} />
    </TouchableOpacity>)
  };
  const Options = () => {
    return (<TouchableOpacity >
      <Ionicons name="ellipsis-horizontal-outline" size={30} />
    </TouchableOpacity>)
  };

  const Header = () => {
    return (
      <View style={{ flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 20 }}>
        <BackButton />
        <Options />
      </View>
    );
  }
  const LeagueLogo = () => (<SafeImage
    style={{ width: 65, height: 65, borderRadius: '50%', marginRight: 15 }}
    source={{ uri: leaguePicture }}
  />);
  const LeagueTitle = () => (
    <Text style={{ fontSize: 20, fontWeight: "700", padding: 5, fontFamily: 'Gobold-Bold-Italic', color: COLORS.sand, textTransform: 'uppercase' }}>{leagueName}</Text>
  );
  const LiveIndicator = () => {
    return (
      <View style={{ backgroundColor: '#1A1E4B', width: '100%', borderRadius: 9, height: 50, justifyContent: 'center', padding: 15, marginTop: 20 }}>
        <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }} onPress={() => navigation.navigate('UserScores', { leagueId })}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="ellipse" size={20} color="red" />
            <Text style={{ color: COLORS.white }}> Live</Text>
          </View>
          <Text style={{ color: COLORS.white, opacity: 0.6, fontWeight: '600' }}>Billabong Pro Pipeline</Text>
          <View style={{ backgroundColor: COLORS.orange, borderRadius: '50%', width: 25, height: 25, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="arrow-forward-outline" size={20} color="white" />
          </View>
        </TouchableOpacity>
      </View>
    );
  }
  return (
    <SafeAreaView style={{ position: 'relative', flex: 1, width: '100%' }}>
      <View>
        <Header />
        <View>
          <View style={{ height: '15%' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
              <LeagueLogo />
              <LeagueTitle />
            </View>
            <View style={{ paddingHorizontal: 20 }}>
              <LiveIndicator />
            </View>
          </View>
          <View style={{ height: '85%', paddingTop: 40 }}>
            <TabContainer navigation={navigation} leagueDetails={{ leagueId, leagueName, leaguePicture, inviteCode, commissoner }} />
          </View>
        </View>
      </View>
    </SafeAreaView>
  )
}