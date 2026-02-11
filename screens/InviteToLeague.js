import { View, Text, SafeAreaView, TouchableOpacity, StyleSheet, Image } from 'react-native'
import React, { useState } from 'react'
import COLORS from '../colors'
import Ionicons from '@expo/vector-icons/Ionicons';
import CustomButton from '../components/CustomButton';
import Input from '../components/Input';
import { FlatList } from 'react-native-gesture-handler';
import * as Clipboard from 'expo-clipboard';
import SafeImage from '../components/SafeImage';

export default function InviteToLeague({ route, navigation }) {
  const [users, setUsers] = useState([{ id: 1, name: 'Julio Vargas', added: false }, { id: 2, name: 'Julian Anderson', added: false }, { id: 3, name: 'Antonio Valentine', added: false }]);
  const [filtered, setFiltered] = useState([]);
  const [copiedText, setCopiedText] = React.useState('');
  const { inviteCode, leagueId, leagueName } = route.params;
  const copyToClipboard = async () => {
    await Clipboard.setStringAsync(inviteCode);
  };
  const filterInvites = (text) => {

    if (text) {
      const newData = users.filter(item => {
        return item.name.trim().indexOf(text.trim()) > -1
      }
      );
      setFiltered(newData);
    }
    else
      setFiltered([]);
  }
  const BackButton = () => {
    return (<View style={styles.header}><TouchableOpacity style={{ borderRadius: '50%', padding: 13, borderWidth: 0.2 }} onPress={navigation.goBack}>
      <Ionicons name="arrow-back-outline" size={30}
        color={COLORS.sand} />
    </TouchableOpacity></View>);
  }
  const FilteredInvites = () => {
    const inviteUser = (id) => {
      let tempusers = users.map(item => {
        if (item.id === id)
          item.added = true;
        return item;
      });
      setUsers(tempusers);
    };
    const UserCard = ({ item }) => (<View style={{ height: 96, width: '100%', borderColor: '#E8E8E8', padding: 18, borderWidth: 1, borderRadius: 22, marginVertical: 5, justifyContent: 'center' }}>
      <View style={{ flexDirection: "row", justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row' }}>
          <View>
            <SafeImage
              style={{ width: 60, height: 60, borderRadius: 30 }}
              source={{ uri: 'https://i.pinimg.com/originals/e1/04/ac/e104ac3ad81538e1875269e5fee12ae5.jpg' }}
            />
          </View>
          <View style={{ flexDirection: 'column', justifyContent: 'center', marginLeft: 10 }}>
            <Text style={{ color: COLORS.darkblue, fontSize: 14, fontWeight: '500' }}>{item.name}</Text>
            <Text style={{ color: '#888CA4', fontSize: 10, fontWeight: '500', marginTop: 5 }}>{item.added ? 'Added' : 'Not Added'}</Text>
          </View>
        </View>
        {item.added ? <Ionicons
          name="checkmark-outline"
          size={25}
          color="#7DB98E"
        /> : <TouchableOpacity style={{ height: 33, width: 33, borderRadius: "50%", backgroundColor: COLORS.orange, justifyContent: 'center', alignItems: 'center' }} onPress={() => inviteUser(item.id)}>
          <Ionicons
            name="add-outline"
            size={25}
            style={{ color: COLORS.white }}
          />
        </TouchableOpacity>}
      </View>
    </View>);
    return (<FlatList style={{ marginHorizontal: 20 }} data={filtered} keyExtractor={item => item.id} showsVerticalScrollIndicator={false} renderItem={UserCard} />);
  };
  const InviteCodeAndFinishButton = () => (
    <View style={{ flex: 1, margin: 20, flexDirection: "column", justifyContent: 'flex-end' }}>
      <Text style={{ fontSize: 12, color: COLORS.sand, textAlign: 'center', marginBottom: 10 }}>You can also send out your {"\n"} your league code to invite people</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontSize: 25, fontWeight: '500', textAlign: 'center', color: COLORS.sand, marginRight: 10 }}>{inviteCode}</Text>
        <TouchableOpacity onPress={copyToClipboard}>
          <Ionicons name="copy-outline" size={25} style={{ color: COLORS.sand }} />
        </TouchableOpacity>
      </View>
      <CustomButton title={"Finish"} onPress={() => { navigation.navigate('LeagueCreationSuccessful') }} />
    </View>
  )
  return (
    <SafeAreaView style={{ flex: 1, paddingHorizontal: 20 }}>
      <BackButton />
      <View style={{ flex: 3 }}>
        <View style={{ paddingTop: 50, height: "100%" }}>
          <View>
            <View style={{ paddingHorizontal: 80 }}>
              <Text style={{ fontSize: 28, fontWeight: "bold", textAlign: 'center', textTransform: 'uppercase', color: COLORS.sand, fontFamily: 'Gobold-Bold-Italic' }}>Invite people to your league</Text>
              <Text style={{ fontSize: 12, color: COLORS.sand, textAlign: 'center', marginTop: 16 }}>Search for existing users or
                send email invites to new users</Text>
            </View>
            <View style={{ padding: 20 }}>
              <Input
                onChangeText={filterInvites}
                onFocus={() => { }}
                placeholder="Search"
                error={''}
              />
            </View>
          </View>
          <FilteredInvites />
        </View>
      </View>
      <InviteCodeAndFinishButton />
    </SafeAreaView>
  )

}

const styles = StyleSheet.create({
  header: {
    paddingTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    justifyContent: "space-between"
  }
});