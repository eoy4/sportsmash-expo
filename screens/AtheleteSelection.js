import { View, Text, Image, TouchableOpacity, Modal, StyleSheet, ActivityIndicator } from 'react-native'
import React, { useEffect, useState } from 'react'
import Ionicons from '@expo/vector-icons/Ionicons';
import { FlatList, TextInput, TouchableWithoutFeedback } from 'react-native-gesture-handler';
import COLORS from '../colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import Pressable from 'react-native/Libraries/Components/Pressable/Pressable';
import { LinearGradient } from 'expo-linear-gradient';
import { collection, getDocs, query, where } from 'firebase/firestore';
import Loader from '../components/Loader';
import { db } from '../config/firebaseConfig';
import { getLeagueEventUserPicks, getLeagueUserTopFivePicks, updateUserPick, updateUserTopFivePick } from '../functions';
import { GlobalContext } from '../data/GlobalContext';
import { useUserPicksStore } from '../data/AppStores';
import TealBackground from '../components/TealBackground';

export default function AtheleteSelection({ navigation, route }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const { userPicks, setUserPicks } = useUserPicksStore();
  const [surfers, setSurfers] = useState([]);
  const [athleteSeasonScore, setAthleteSeasonScore] = useState(0);
  const [selectedSurfer, setSelectedSurfer] = useState(null);
  const { globals, updateGlobals } = React.useContext(GlobalContext);
  const [loadedImagesCount, setLoadedImagesCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredSurfers, setFilteredSurfers] = useState([]);
  const [allImagesLoaded, setAllImagesLoaded] = useState(false);
  const clearSearch = () => {
    setSearchTerm('');
    setFilteredSurfers(surfers);
  };

  const loadSurfers = async () => {
    //get all athletes who have gender as pickgender
    const q = query(collection(db, "athletes"), where("gender", "==", route.params.pickgender, "status", "==", "Active"));
    let resp = await getDocs(q);
    let athletes = resp.docs;
    setSurfers(athletes.map(
      athlete => {
        if (!route.params.eventid) {
          if (globals.topFivePicks && globals.topFivePicks.length > 0) {
            let pickedByUser = false;
            for (let i = 0; i < globals.topFivePicks.length; i++) {
              if (globals.topFivePicks[i].surferDetails.surferId === athlete.id) {
                pickedByUser = true;
                break;
              }
            }
            return { id: athlete.id, ...athlete.data(), pickedByUser }
          } else {
            return { id: athlete.id, ...athlete.data(), pickedByUser: false }
          }
        }
        else {
          if (globals.userPicks && globals.userPicks.length > 0) {
            let pickedByUser = false;
            for (let i = 0; i < globals.userPicks.length; i++) {

              if (globals.userPicks[i].surferDetails.surferId === athlete.id) {
                pickedByUser = true;
                break;
              }
            }
            return { id: athlete.id, ...athlete.data(), pickedByUser }
          } else {
            return { id: athlete.id, ...athlete.data(), pickedByUser: false }
          }
        }
      }
    ));

    setFilteredSurfers(athletes.map(
      athlete => {
        if (!route.params.eventid) {
          if (globals.topFivePicks && globals.topFivePicks.length > 0) {
            let pickedByUser = false;
            for (let i = 0; i < globals.topFivePicks.length; i++) {
              if (globals.topFivePicks[i].surferDetails.surferId === athlete.id) {
                pickedByUser = true;
                break;
              }
            }
            return { id: athlete.id, ...athlete.data(), pickedByUser }
          } else {
            return { id: athlete.id, ...athlete.data(), pickedByUser: false }
          }
        }
        else {
          if (globals.userPicks && globals.userPicks.length > 0) {
            let pickedByUser = false;
            for (let i = 0; i < globals.userPicks.length; i++) {

              if (globals.userPicks[i].surferDetails.surferId === athlete.id) {
                pickedByUser = true;
                break;
              }
            }
            return { id: athlete.id, ...athlete.data(), pickedByUser }
          } else {
            return { id: athlete.id, ...athlete.data(), pickedByUser: false }
          }
        }
      }
    ));
  }
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        await loadSurfers();

      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);

      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (loadedImagesCount === surfers.length) {
      setAllImagesLoaded(true);
    }
  }, [loadedImagesCount]);

  const renderItem = ({ item }) => {
    const updatePickHandler = () => {
      //need to make this await 
      setLoading(true);
      if (route.params.eventid) {
        updateUserPick(route.params.leagueId, route.params.eventid, item.id, route.params.pickgender, route.params.box).then(() => {
          getLeagueEventUserPicks(route.params.leagueId, route.params.eventid).then((resp) => {
            //updateGlobals({...globals,userPicks:resp});
            setUserPicks(resp);
            navigation.goBack();
          });
        }).catch((error) => {
          console.log(error);
          setLoading(false);
        });
      }
      else {
        updateUserTopFivePick(route.params.leagueId, route.params.pickgender, item.id, route.params.box).then(() => {
          getLeagueUserTopFivePicks(route.params.leagueId).then((resp) => {
            updateGlobals({ ...globals, topFivePicks: resp });
            navigation.goBack();
          });
        })
          .catch((error) => {
            console.log(error);
            setLoading(false);
          });
      }

    }

    //create a view filled with image and name of the surfer at the bottom overlaying it
    //grey out the athlete card if picked by user and disable click
    return (<Pressable onPress={item.pickedByUser || item.injured ? null : updatePickHandler} style={{ opacity: item.pickedByUser || item.injured ? 0.5 : 1, position: 'relative', flex: 1 / 3, height: 150, borderRadius: 7, backgroundColor: COLORS.darkgreen, marginRight: 5, marginBottom: 5, justifyContent: 'center', alignItems: 'center' }}>
      <Image
        style={{ width: '100%', height: '85%', position: 'absolute', borderRadius: 7, bottom: 10 }}
        source={{ uri: item.profilePic ? item.profilePic : 'https://firebasestorage.googleapis.com/v0/b/super-fantasy-surf.appspot.com/o/athletes%2FBMA.png?alt=media&token=0cbbde16-a90d-492e-8bec-70cd577d0c16' }}
        onLoad={() => { console.log('hello'); setLoadedImagesCount(loadedImagesCount + 1) }}
      />
      <Pressable onPress={() => {
        setSelectedSurfer(item);
        setModalVisible(true);
        getAthleteSeasonScore().then((score) => {
          console.log('score', score);
          setAthleteSeasonScore(score);
        });
      }} style={{ position: 'absolute', right: 10, top: 10 }}>
        <Ionicons name="information-circle" color={COLORS.white} size={12} />
      </Pressable>
      <View style={{ position: 'absolute', bottom: 0, flexDirection: 'row', width: '100%', justifyContent: 'center', alignItems: 'flex-end' }}>
        <Text style={{ flex: 2, fontSize: 6, fontFamily: 'Gobold-Bold-Italic', textTransform: 'uppercase', color: COLORS.sand, backgroundColor: COLORS.darkred, textAlign: 'right', paddingVertical: 3 }}>{item.firstName}</Text>
        <Text style={{ fontSize: 18, height: 28, fontFamily: 'Gobold-Bold-Italic', textTransform: 'uppercase', color: COLORS.sand, backgroundColor: COLORS.darkred, textAlign: 'center', paddingHorizontal: 5, paddingVertical: 3 }}>{item.tricode}</Text>
        <Text style={{ flex: 2, fontSize: 6, fontFamily: 'Gobold-Bold-Italic', textTransform: 'uppercase', color: COLORS.sand, backgroundColor: COLORS.darkred, paddingVertical: 3 }}>{item.lastName}</Text>
      </View>
    </Pressable>);
  };
  const GradientBackground = ({ children, styles }) => {
    return (<LinearGradient useAngle
      colors={['#3F777D', '#6EAEAB']}
      style={[{ paddingTop: 50, ...styles }]}>
      {children}
    </LinearGradient>);
  }
  // const filterSurfers = () => {
  //     setLoadedImagesCount(0);
  //     if(searchTerm.length === 0){
  //         setFilteredSurfers(surfers);
  //         return;
  //     }

  //     const filteredItems = surfers.filter(item =>
  //         //firstname and lastname check
  //         item.firstName.toLowerCase().includes(searchTerm.toLowerCase()) || item.lastName.toLowerCase().includes(searchTerm.toLowerCase())
  //       );

  //     setFilteredSurfers(filteredItems);
  // }
  // const handleSearch = (value)=>{

  //     setSearchTerm(value);

  // }
  const LeagueStats = () => {
    //create a view 
    //inside the view create three views
    return (
      <View style={{ margin: 20, flexDirection: 'row', borderColor: COLORS.burgundy, borderWidth: 6, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ flex: 1, flexDirection: 'row', height: 45, backgroundColor: COLORS.darkblue, alignItems: "center", borderRightWidth: 6, borderRightColor: COLORS.burgundy, justifyContent: 'space-around' }}>
          <Text style={{ color: COLORS.burgundy, fontFamily: 'Gobold-Bold-Italic' }}>Season{"\n"}score</Text>
          <Text style={{ color: COLORS.sand, fontFamily: 'CuteFont-Regular', fontSize: 32 }}>{typeof athleteSeasonScore === 'number' ? athleteSeasonScore : 0}</Text>
        </View>
        <View style={{ flex: 1, flexDirection: 'row', height: 45, backgroundColor: COLORS.darkblue, alignItems: "center", borderRightWidth: 6, borderRightColor: COLORS.burgundy, justifyContent: 'space-around' }}>
          <Text style={{ color: COLORS.burgundy, fontFamily: 'Gobold-Bold-Italic' }}>Overall{"\n"}Rank</Text>
          <Text style={{ color: COLORS.sand, fontFamily: 'CuteFont-Regular', fontSize: 32 }}>3/50</Text>
        </View>
      </View>
    );
  }
  getAthleteSeasonScore = async () => {

    if (!selectedSurfer) return 0;
    console.log('c1');
    //loop through all eventresults 
    let score = 0;
    const q = query(collection(db, "eventResults"));
    const querySnapshot = await getDocs(q);
    let eventScoreSum = 0;
    for (const doc of querySnapshot.docs) {
      let eachEventResultScores = doc.data()?.scores;
      for (let i = 0; filteredSurfers.length; i++) {
        if (Object.keys(eachEventResultScores).includes(filteredSurfers[i]?.id) && eachEventResultScores[selectedSurfer?.id]?.eventPoints) {
          console.log(filteredSurfers[i]?.firstName + " " + filteredSurfers[i]?.lastName);
        }
      }
      // if(eachEventResultScores[selectedSurfer?.id]?.eventPoints)
      // {

      //     console.log(selectedSurfer?.id,)
      // }
      //let eachEventResultScores = doc.data()?.scores;
      let keys = Object.keys(eachEventResultScores);

      //eventScoreSum += eachEventResultScores[selectedSurfer?.id]?.eventPoints;
    }
    console.log('c2', eventScoreSum);
    return eventScoreSum ?? 0;
  }
  const AthleteDetailModalContainer = () => {
    console.log(modalVisible);
    let item = selectedSurfer;
    return (
      <Modal visible={modalVisible} presentationStyle='fullScreen'>
        <View style={{ height: '100%', paddingVertical: 50, paddingHorizontal: 20, borderRadius: 40, backgroundColor: COLORS.darkgreen, position: 'relative' }}>
          <View style={{ position: 'absolute', top: 140, left: 45, zIndex: '20' }}>
            <Image
              style={{ width: 45, height: 25 }}
              source={{ uri: item?.profilePic }}
            />
            <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-around', marginTop: 10 }}>
              <Text style={{ fontSize: 8, color: COLORS.sand, fontFamily: 'Gobold-Bold-Italic', textTransform: 'uppercase' }}>STANCE</Text>
              <Text style={{ fontSize: 15, color: COLORS.sand, fontFamily: 'Gobold-Bold-Italic' }}>R</Text>
            </View>
          </View>
          <Pressable onPress={() => {
            setModalVisible(false);
            setAthleteSeasonScore(0);
            console.log('j');
          }} style={{ position: 'absolute', right: 40, top: 60, zIndex: '100' }}>
            <Ionicons
              name="close-outline"
              size={35}
              style={{ color: COLORS.sand }}
            />
          </Pressable>
          <View style={{ flex: 1, borderWidth: 3, borderColor: COLORS.sand, borderRadius: 20, overflow: 'hidden', position: 'relative' }}>
            <GradientBackground styles={{ flex: 2 }}>
              <View style={{ flexDirection: "row", justifyContent: 'space-between', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 }}>
                <View style={{ flex: 1, height: 1, backgroundColor: COLORS.sand }}></View>
                <Text style={{ flex: 1, textAlign: 'center', color: COLORS.sand, fontFamily: 'Gobold-Bold-Italic', textTransform: "uppercase" }}>Athlete Stats</Text>
                <View style={{ flex: 1, height: 1, backgroundColor: COLORS.sand }}></View>
              </View>
              <Image style={{ width: '100%', height: '85%', position: 'absolute', borderRadius: 7, bottom: 10 }}
                source={{ uri: item.profilePic ? item.profilePic : 'https://firebasestorage.googleapis.com/v0/b/super-fantasy-surf.appspot.com/o/athletes%2FBMA.png?alt=media&token=0cbbde16-a90d-492e-8bec-70cd577d0c16' }} />
              <View style={{ position: 'absolute', bottom: 0, flexDirection: 'row', width: '100%', justifyContent: 'center', alignItems: 'flex-end' }}>
                <Text style={{ backgroundColor: COLORS.darkred, flex: 2, fontSize: 18, fontFamily: 'Gobold-Bold-Italic', textAlign: 'right', textTransform: 'uppercase', color: COLORS.sand, paddingVertical: 7 }}>{item.firstName}</Text>
                <View style={{ borderTopLeftRadius: 20, borderTopRightRadius: 20, overflow: 'hidden' }}><Text style={{ fontSize: 38, padding: 10, paddingRight: 20, height: 60, fontFamily: 'Gobold-Bold-Italic', textTransform: 'uppercase', color: COLORS.sand, backgroundColor: COLORS.darkred }}>{item.tricode}</Text></View>
                <Text style={{ backgroundColor: COLORS.darkred, flex: 2, fontSize: 18, fontFamily: 'Gobold-Bold-Italic', textTransform: 'uppercase', color: COLORS.sand, paddingVertical: 7 }}>{item.lastName}</Text>
              </View>
            </GradientBackground>
            <View style={{ flex: 1 }}>
              <LeagueStats />
              <View style={{ marginHorizontal: 20 }}>
                <Text style={{ color: COLORS.sand, fontSize: 12 }}>You are using this athlete in:</Text>
                <Text style={{ color: COLORS.sand, fontWeight: 'bold', fontSize: 12 }}>Billabong Pipeline Pro and Koopa Beach Open</Text>
              </View>
              <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-around', marginHorizontal: 15, marginTop: 10 }}>
                <View style={{ width: '45%', height: '80%', flexDirection: 'row' }}>
                  <FlatList
                    data={['HAW', 1000, 'USA', 400, 'BRA', 550]}
                    renderItem={({ item, index }) => <View key={index} style={{ flex: 1, justifyContent: "center", alignItems: 'center', padding: 3, borderWidth: 1, borderColor: COLORS.sand, backgroundColor: typeof item === 'string' ? '#14282B' : 'transparent' }}><Text style={{ color: COLORS.sand, fontFamily: typeof item === 'string' ? 'Gobold-Bold-Italic' : 'CuteFont-Regular', fontSize: typeof item === 'string' ? 12 : 16 }}>{item}</Text></View>}
                    numColumns={2}
                  />
                </View>
                <View style={{ width: '45%', height: '80%' }}>
                  <FlatList
                    data={['HAW', 1000, 'USA', 400, 'BRA', 550]}
                    renderItem={({ item, index }) => <View key={index} style={{ flex: 1, justifyContent: "center", alignItems: 'center', padding: 3, borderWidth: 1, borderColor: COLORS.sand, backgroundColor: typeof item === 'string' ? '#14282B' : 'transparent' }}><Text style={{ color: COLORS.sand, fontFamily: typeof item === 'string' ? 'Gobold-Bold-Italic' : 'CuteFont-Regular', fontSize: typeof item === 'string' ? 12 : 16 }}>{item}</Text></View>}

                    numColumns={2}
                  />
                </View>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    );
  }
  const BackButton = () => {
    return (<TouchableOpacity onPress={navigation.goBack} >
      <Ionicons name="arrow-back-outline" size={30} color={COLORS.sand} />
    </TouchableOpacity>)
  };

  return (
    <SafeAreaView style={{ flex: 1, width: '100%' }}>
      <TealBackground>
        {modalVisible && <AthleteDetailModalContainer />}
        <View style={{ width: '100%', height: '100%', padding: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <BackButton />
            <Text style={{ color: COLORS.sand, fontFamily: 'Gobold-Bold-Italic', textTransform: "uppercase", fontSize: 14 }}>{route.params.eventName}</Text>
          </View>
          <Text style={{ color: COLORS.sand, fontSize: 14, marginVertical: 20 }}>Select your athlete for this slot</Text>
          {/* <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <TextInput
        placeholder='Search surfer'
        value={searchTerm}
        style={{
          flex: 1,
          borderRadius: 12,
          borderWidth: 1,
          paddingVertical: 15,
          paddingLeft: 15,
          marginVertical: 15,
          borderColor: COLORS.sand,
          color: COLORS.sand,
        }}
        placeholderTextColor={COLORS.sand}
        onChangeText={handleSearch}
      />
      {searchTerm.length > 0 && (
        <TouchableWithoutFeedback onPress={clearSearch}>
          <View style={{ padding: 10 }}>
            <Text style={{ color: 'red' }}>Clear</Text>
          </View>
        </TouchableWithoutFeedback>
      )}
      <TouchableOpacity onPress={() => filterSurfers()} style={{marginLeft:10}}>
            <Ionicons name="search" color={COLORS.white} size={22} />   
      </TouchableOpacity>
                        </View> */}
          {<Loader visible={loadedImagesCount !== filteredSurfers.length} />}
          {!!filteredSurfers.length && (<FlatList
            data={filteredSurfers}
            renderItem={renderItem}
            numColumns={3}
            showsVerticalScrollIndicator={false}
            keyExtractor={(item, index) => index.toString()}
          />)}
        </View>
      </TealBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    paddingTop: 30
  },
  head: {
    height: 40,
    backgroundColor: '#000'
  },
  text: {
    margin: 6,
    color: COLORS.sand,
    fontSize: 11,
    textTransform: 'uppercase',
    fontFamily: 'Gobold-Bold-Italic',
  },
});