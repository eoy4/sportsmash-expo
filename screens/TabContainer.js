import {
  View,
  Text,
  Image,
  StyleSheet,
  LogBox,
  ScrollView,
} from "react-native";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  TextInput,
  TouchableOpacity,
} from "react-native-gesture-handler";
import COLORS from "../colors";
import Ionicons from "@expo/vector-icons/Ionicons";
import Pressable from "react-native/Libraries/Components/Pressable/Pressable";
import CustomButton from "../components/CustomButton";
import Modal from "react-native-modal";
import Loader from "../components/Loader";
import DropDownPicker from 'react-native-dropdown-picker';

import {
  asyncCreate,
  getAllSurfers,
  getCountries,
  getEvents,
  getLeagueEventUserPicks,
  getLeagueManagers,
  getLeagueUserTopFivePicks,
  isTopFiveModalPreviouslyShown,
  removeTopFivePick,
  removeUserPick,
  updateDocument,
} from "../functions";
import { auth } from "../config/firebaseConfig";
import { Table, Row, Rows } from "react-native-table-component";
import { Asset } from "expo-asset";
import { GlobalContext } from "../data/GlobalContext";
import SafeImage from "../components/SafeImage";

export default function TabContainer({ navigation, leagueDetails }) {
  let loggedinuserroleinleague = "Commissioner";
  const { leagueId, leagueName, leaguePicture, inviteCode, commissoner } =
    leagueDetails;
  const [selectedTab, setSelectedTab] = useState(2);
  const [isTopFiveLocked, setIsTopFiveLocked] = useState(true);
  const [showTopFive, setShowTopFive] = useState(false);
  const [showExpandedTournaments, setShowExpandedTournaments] = useState(false);
  const [events, setEvents] = useState([]);
  const [countries, setCountries] = useState([]);
  const [showSurfers, setShowSurfers] = useState(false);
  const [pickingBoxId, setPickingBoxId] = useState({ gender: "m", id: 1 });
  const [selectedEvent, setSelectedEvent] = useState({});
  const [liveMode, setLiveMode] = useState(false);
  const [leaderBoardType, setLeaderBoardType] = useState("event");
  const [modalVisible, setModalVisible] = useState(false);
  const [stopRegistrationModalVisible, setStopRegistrationModalVisible] =
    useState(false);
  const [loading, setLoading] = useState(true);
  const { globals, updateGlobals } = React.useContext(GlobalContext);

  let tabItems = [
    { id: 1, item: liveMode ? "Leaderboard" : "Managers" },
    { id: 2, item: "Event Picks" },
    { id: 3, item: "Athletes" },
  ];

  const [managers, setManagers] = useState([]);
  LogBox.ignoreLogs([
    "Failed prop type: Invalid prop `textStyle` of type `array` supplied to `Cell`, expected `object`.",
  ]);

  const loadEvents = async () => {
    const resevents = await getEvents();
    let tempevents = resevents.filter((event) => {
      return !event.start_date;
    });
    setSelectedEvent(tempevents[0]);
    setEvents(tempevents);
    const userpicksres = await getLeagueEventUserPicks(
      leagueId,
      tempevents[0].id
    );
    updateGlobals({ ...globals, userPicks: userpicksres });
  };
  const loadManagers = async () => {
    const managers = await getLeagueManagers(leagueId);
    setManagers(managers);
  };
  const loadCountries = async () => {
    const countries = await getCountries();
    setCountries(countries);
  };
  const initializeData = async () => {
    await loadEvents();
    await loadManagers();
    await loadCountries();
  };
  useEffect(() => {
    if (!selectedEvent.id) {
      initializeData().then(() => {
        setLoading(false);
        isTopFiveModalPreviouslyShown().then((isShown) => {
          if (isShown !== "true") {
            setModalVisible(true);
            asyncCreate("topFiveModalWasShown", "true").then((response) => {
              setModalVisible(false);
            });
          }
        });
      });
    } else {
      //if isTopFiveLocked is false, then we need to load topfivepicks , else load event user picks
      if (!isTopFiveLocked) {
        getLeagueUserTopFivePicks(leagueId).then((res) => {
          updateGlobals({ ...globals, topFivePicks: res });
        });
      } else {
        getLeagueEventUserPicks(leagueId, selectedEvent.id).then((res) => {
          updateGlobals({ ...globals, userPicks: res });
        });
      }
    }
  }, [selectedEvent]);
  const removeUserPickHandler = (pickId) => {
    setLoading(true);
    removeUserPick(pickId).then((resp) => {
      //update user picks by reloading
      getLeagueEventUserPicks(leagueId, selectedEvent.id).then((res) => {
        updateGlobals({ ...globals, userPicks: res });
        setLoading(false);
      });
    });
  };
  const removeTopFivePickHandler = (pickId) => {
    setLoading(true);
    removeTopFivePick(pickId).then((resp) => {
      //update user picks by reloading
      getLeagueUserTopFivePicks(leagueId).then((res) => {
        updateGlobals({ ...globals, topFivePicks: res });
        setLoading(false);
      });
    });
  };
  function handleRegistrationClose() {
    setLoading(true);
    //update registrationStatus flag to closed
    updateDocument("leagues", leagueId, { registrationStatus: "closed" }).then(
      (res) => {
        setLoading(false);
        ƒ;
        setStopRegistrationModalVisible(false);
      }
    );
  }
  const TabsList = tabItems.map(({ id, item }) => (
    <Pressable
      key={id}
      onPress={() => setSelectedTab(id)}
      style={{
        borderBottomColor: selectedTab == id ? COLORS.burgundy : "transparent",
        borderBottomWidth: 3,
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
          flexDirection: "row",
          borderBottomWidth: 1,
          borderBottomColor: COLORS.sand,
          justifyContent: "space-between",
          marginHorizontal: 20,
        }}
      >
        {TabsList}
      </View>
    );
  };
  const JoinedManagersHeader = () => {
    return (
      <View
        style={{
          marginTop: 20,
          flexDirection: "row",
          justifyContent: "space-between",
          width: "100%",
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontSize: 18,
            fontWeight: "bold",
            fontFamily: "Gobold-Bold-Italic",
            textTransform: "uppercase",
            color: COLORS.sand,
          }}
        >
          Managers
        </Text>
        {auth.currentUser.uid === commissoner && (
          <View
            style={{
              height: 35,
              width: 35,
              borderRadius: "50%",
              backgroundColor: COLORS.darkred,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Pressable
              onPress={() =>
                navigation.navigate("InviteToLeague", {
                  leagueId,
                  leagueName,
                  inviteCode,
                })
              }
            >
              <Ionicons
                name="add-outline"
                size={25}
                style={{ color: COLORS.white, margin: 5 }}
              />
            </Pressable>
          </View>
        )}
      </View>
    );
  };
  const JoinedManagersList = () => {
    let ManagerItem = ({ item }) => {
      const { profilePic, managerName, leagueManagerId, user } = item;
      return (
        <View
          style={{
            height: 96,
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
              navigation.navigate("ManagerDetail", {
                manager: item,
              })
            }}>
              <View style={{ position: "relative" }}>
                <SafeImage
                  style={{ width: 60, height: 60, borderRadius: 30 }}
                  source={{ uri: profilePic }}
                />
                <View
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
                </View>
              </View>
              <View
                style={{
                  flexDirection: "column",
                  justifyContent: "center",
                  marginLeft: 15,
                }}
              >
                {user === commissoner && (
                  <View
                    style={{
                      marginBottom: 5,
                      backgroundColor: COLORS.darkred,
                      borderRadius: 5,
                      alignSelf: "flex-start",
                    }}
                  >
                    <Text
                      style={{ fontSize: 9, color: COLORS.white, padding: 5 }}
                    >
                      Commissioner
                    </Text>
                  </View>
                )}
                <Text
                  style={{
                    color: COLORS.darkblue,
                    fontSize: 14,
                    fontWeight: "500",
                    color: COLORS.sand,
                    fontFamily: "Gobold-Bold-Italic",
                  }}
                >
                  {managerName}
                </Text>
                <Text
                  style={{
                    color: "#888CA4",
                    fontSize: 10,
                    fontWeight: "500",
                    marginTop: 5,
                  }}
                >
                  2331 points
                </Text>
              </View>
            </TouchableOpacity>
            {auth.currentUser.uid == commissoner && (
              <TouchableOpacity
                style={{
                  height: 20,
                  width: 20,
                  borderRadius: "50%",
                  backgroundColor: "black",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Ionicons
                  name="close-outline"
                  size={15}
                  style={{ color: COLORS.white }}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>
      );
    };
    return (
      <FlatList
        data={managers}
        renderItem={ManagerItem}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => item.leagueManagerId}
        style={{ height: "67%" }}
      />
    );
  };
  const CloseRegistrationModalContainer = () => {
    return (
      <View>
        <Modal isVisible={stopRegistrationModalVisible}>
          <View
            style={{
              height: 250,
              padding: 30,
              borderRadius: 40,
              backgroundColor: COLORS.darkgreen,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  fontWeight: "700",
                  fontSize: 22,
                  color: COLORS.sand,
                  fontFamily: "Gobold-Bold-Italic",
                  textTransform: "uppercase",
                }}
              >
                Close Registration
              </Text>
              <Pressable onPress={() => setStopRegistrationModalVisible(false)}>
                <Ionicons
                  name="close-outline"
                  size={25}
                  style={{ color: COLORS.grey }}
                />
              </Pressable>
            </View>
            <Text
              style={{
                fontSize: 12,
                marginTop: 15,
                fontWeight: "500",
                lineHeight: 20,
                color: COLORS.sand,
              }}
            >
              This will close registration for your league.{"\n"} No new members
              will be able to join.
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: 10,
              }}
            >
              <CustomButton
                title="Cancel"
                style={{ width: "40%" }}
                backgroundcolor={COLORS.lightgreen}
                onPress={() => setStopRegistrationModalVisible(false)}
              />
              <CustomButton
                title="Gotit"
                style={{ width: "40%" }}
                backgroundcolor={COLORS.darkred}
                onPress={handleRegistrationClose}
              />
            </View>
          </View>
        </Modal>
      </View>
    );
  };
  const TopFivePicksModal = () => {
    return (
      <View>
        <Modal isVisible={modalVisible}>
          <View style={{ height: 300, padding: 30, borderRadius: 48 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  fontWeight: "700",
                  fontSize: 22,
                  lineHeight: 22,
                  fontFamily: "Gobold-Bold-Italic",
                  color: COLORS.sand,
                }}
              >
                Top 5 picks
              </Text>
              <Pressable onPress={() => setModalVisible(false)}>
                <Ionicons
                  name="close-outline"
                  size={25}
                  style={{ color: COLORS.grey }}
                />
              </Pressable>
            </View>
            <Text
              style={{
                fontSize: 12,
                marginTop: 15,
                fontWeight: "500",
                lineHeight: 20,
                color: "#888CA4",
              }}
            >
              Select your picks for the Top 5 athletes of the season, that will
              make it to the final.
              {"\n"}
              {"\n"}Once you make your picks, they will be locked in. You’ll get
              a chance to revise your picks on the mid-season break.
            </Text>
            <View style={{ alignItems: "center" }}>
              <CustomButton
                title="Gotit"
                backgroundcolor={COLORS.pink}
                onPress={() => setModalVisible(false)}
                style={{ width: "70%" }}
              />
            </View>
          </View>
        </Modal>
      </View>
    );
  };
  const TopFivePicksHeader = () => {
    return (
      <View style={{ marginVertical: 15 }}>
        <Text
          style={{
            fontSize: 14,
            fontWeight: "bold",
            color: COLORS.sand,
            fontFamily: "Gobold-Bold-Italic",
            textTransform: "uppercase",
            textAlign: "center",
          }}
        >
          Top 5 Selection
        </Text>
        <Text
          style={{
            fontWeight: "500",
            color: "#888CA4",
            fontSize: 12,
            marginTop: 5,
            color: COLORS.sand,
            textAlign: "center",
          }}
        >
          Select your picks for the Top 5 of the season
        </Text>
      </View>
    );
  };
  const TopFivePicksList = () => {
    let picks = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }];

    const SelectionItemContainer = ({ item }) => {
      let menspicks = [];
      let womenspicks = [];
      if (globals.topFivePicks && globals.topFivePicks.length) {
        menspicks = globals.topFivePicks.filter(
          (userpick) => userpick.pickGender == "M"
        );
        womenspicks = globals.topFivePicks.filter(
          (userpick) => userpick.pickGender == "F"
        );
      }

      const getUserPickForABox = (box, gender) => {
        if (!globals.topFivePicks) return null;
        let pick = {};
        if (gender == "M")
          pick = menspicks.filter((userpick) => userpick.box == box);
        else pick = womenspicks.filter((userpick) => userpick.box == box);
        if (pick.length) return pick[0];
        return null;
      };
      const getSuffix = (id) => {
        if (id == 1) return "st";
        if (id == 2) return "nd";
        if (id == 3) return "rd";
        if (id == 4 || id == 5) return "th";
      };

      const PickBox = ({ gender }) => {
        let boxpick = getUserPickForABox(item.id, gender);
        if (boxpick) {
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
              }}
            >
              <SafeImage
                style={{ width: "100%", height: "100%", borderRadius: 25 }}
                source={{ uri: boxpick.surferDetails.profilePic }}
              />
              <Pressable
                style={{
                  position: "absolute",
                  right: -5,
                  top: -5,
                  borderRadius: "50%",
                  backgroundColor: COLORS.darkred,
                }}
                onPress={() => removeTopFivePickHandler(boxpick.pickId)}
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
            <TouchableOpacity
              onPress={() => {
                navigation.navigate("AtheleteSelection", {
                  box: item.id,
                  leagueId,
                  pickgender: gender,
                  topfive: true,
                });
              }}
              style={{
                width: 80,
                height: 80,
                borderWidth: 1,
                borderColor: "#D9D9D9",
                backgroundColor: "#F5F5F5",
                justifyContent: "center",
                alignItems: "center",
                borderRadius: 6,
                backgroundColor: COLORS.lightgreen,
              }}
            >
              <Ionicons
                name="add-outline"
                size={25}
                style={{ color: COLORS.sand }}
              />
            </TouchableOpacity>
          );
        }
      };

      return (
        <View
          style={{
            width: "100%",
            justifyContent: "space-between",
            flexDirection: "row",
            alignItems: "center",
            marginVertical: 5,
          }}
        >
          <PickBox gender="M" />
          <View style={{ justifyContent: "center", alignItems: "center" }}>
            <Text
              style={{ fontWeight: "700", fontSize: 19, color: COLORS.sand }}
            >
              {item.id}
              {getSuffix(item.id)}
            </Text>
            <Text
              style={{ fontWeight: "500", fontSize: 12, color: COLORS.sand }}
            >
              Place
            </Text>
          </View>
          <PickBox gender="F" />
        </View>
      );
    };
    // return (
    //     <View style={{width:'100%',justifyContent:'space-between',flexDirection:'row',alignItems:'center',marginBottom:10}}>
    //         <TouchableOpacity onPress={()=>{navigation.navigate('AtheleteSelection',{box:item.id,leagueId,pickgender:'M',topfive:true})}} style={{width:80,height:80,borderWidth:1,borderColor:"#D9D9D9",backgroundColor:'#F5F5F5',justifyContent:'center',alignItems:"center",borderRadius:6,backgroundColor:COLORS.lightgreen}}>
    //                 <Ionicons
    //                     name="add-outline"
    //                     size={25}
    //                     style={{color: COLORS.sand}}
    //                 />
    //         </TouchableOpacity>
    //         <View style={{justifyContent:'center',alignItems:'center'}}><Text style={{fontWeight:'700',fontSize:19,color:COLORS.sand}}>{item.id}{getSuffix(item.id)}</Text><Text style={{fontWeight:'500',fontSize:12,color:COLORS.sand}}>Place</Text></View>
    //         <TouchableOpacity onPress={()=>{setShowSurfers(true);setPickingBoxId({gender:'f',id:item.id})}} style={{width:80,height:80,borderWidth:1,backgroundColor:'#F5F5F5',justifyContent:'center',alignItems:"center",backgroundColor:COLORS.lightgreen,borderColor:COLORS.sand}}>
    //                 <Ionicons
    //                     name="add-outline"
    //                     size={25}
    //                     style={{color: COLORS.sand}}
    //                 />
    //         </TouchableOpacity>
    //     </View>
    // )
    return (
      <View style={{ height: 400 }}>
        <FlatList
          data={picks}
          renderItem={SelectionItemContainer}
          showsVerticalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          style={{ paddingHorizontal: 50 }}
        />
      </View>
    );
  };

  const EventLeagueSwitcher = () => {
    return (
      <View
        style={{
          flexDirection: "row",
          backgroundColor: COLORS.sand,
          borderRadius: 60,
          width: 192,
          alignItems: "center",
          marginVertical: 20,
        }}
      >
        <Pressable
          style={{
            borderRadius: 20,
            margin: 5,
            flex: 1,
            backgroundColor:
              leaderBoardType == "event" ? COLORS.pink : "transparent",
          }}
          onPress={() => setLeaderBoardType("event")}
        >
          <Text
            style={{
              padding: 10,
              fontSize: 10,
              textAlign: "center",
              color: leaderBoardType == "event" ? COLORS.white : "#888CA4",
            }}
          >
            Event
          </Text>
        </Pressable>
        <Pressable
          style={{
            borderRadius: 20,
            margin: 5,
            flex: 1,
            backgroundColor:
              leaderBoardType == "league" ? COLORS.pink : "transparent",
          }}
          onPress={() => setLeaderBoardType("league")}
        >
          <Text
            style={{
              padding: 10,
              fontSize: 10,
              textAlign: "center",
              color: leaderBoardType == "league" ? COLORS.white : "#888CA4",
            }}
          >
            League
          </Text>
        </Pressable>
      </View>
    );
  };
  const LeaderBoardHeader = () => {
    return (
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontSize: 18,
            fontWeight: "700",
            fontFamily: "Gobold-Bold-Italic",
            color: COLORS.sand,
          }}
        >
          Leaderboard
        </Text>
        <EventLeagueSwitcher />
      </View>
    );
  };

  const LeaderBoardContainer = () => {
    // useEffect(() => {
    // setLoading(true);
    // getLeagueManagers(leagueId).then(res=>{
    //   setLoading(false);
    //   setManagers(res);
    //  });
    // }, []);

    return (
      <View style={{ paddingHorizontal: 20 }}>
        <LeaderBoardHeader />
        <JoinedManagersList />
      </View>
    );
  };
  const JoinedManagersContainer = () => {
    // useEffect(() => {
    // setLoading(true);
    // getLeagueManagers(leagueId).then(res=>{
    //   setLoading(false);
    //   setManagers(res);
    //  });
    // }, []);

    return (
      <View style={{ marginHorizontal: 20 }}>
        <JoinedManagersHeader />
        <JoinedManagersList />
        <CloseRegistrationModalContainer />
        <CustomButton
          title="Close Registration"
          onPress={() => setStopRegistrationModalVisible(true)}
          style={{ width: "100%", marginTop: 10 }}
        />
      </View>
    );
  };
  const DoneButton = () => {
    return (
      <View style={{ position: "absolute", bottom: 0, width: "100%" }}>
        <CustomButton
          title="Done"
          backgroundcolor={"#EE2352"}
          onPress={() => { }}
        />
      </View>
    );
  };
  const TopFivePicksContainer = () => {
    return (
      <View
        style={{ position: "relative", height: "90%", marginHorizontal: 20 }}
      >
        <TopFivePicksModal />
        <TopFivePicksHeader />
        <TopFivePicksList />
        <DoneButton />
      </View>
    );
  };
  const DraftPlannerContainer = () => {
    if (!selectedEvent) {
      return (
        <View
          style={{
            height: "100%",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: "700",
              fontFamily: "Gobold-Bold-Italic",
              color: COLORS.sand,
            }}
          >
            Please wait
          </Text>
        </View>
      );
    }

    const SelectedTournamentCard = () => {
      return (
        <View
          style={{
            height: 96,
            width: "100%",
            padding: 18,
            justifyContent: "center",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingHorizontal: 5,
              paddingVertical: 10,
              borderBottomColor: COLORS.sand,
              borderBottomWidth: 1,
            }}
          >
            <View style={{ flexDirection: "row" }}>
              <View style={{ position: "relative" }}>
                <View
                  style={{
                    width: 84,
                    height: 55,
                    borderRadius: 6,
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: "#F5F5F5",
                  }}
                >
                  <SafeImage
                    style={{ width: "100%", height: "100%" }}
                    source={{ uri: getCountryflagUrl(selectedEvent.country) }}
                  />
                </View>
              </View>
              <View
                style={{
                  flexDirection: "column",
                  justifyContent: "center",
                  marginLeft: 20,
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "500",
                    fontFamily: "Gobold-Bold-Italic",
                    color: COLORS.sand,
                    textTransform: "uppercase",
                  }}
                >
                  {selectedEvent.name}
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "600",
                    marginTop: 5,
                    color: COLORS.sand,
                    opacity: 0.6,
                  }}
                >
                  Banzai Pipeline, Oahu, Hawaii
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "600",
                    marginTop: 5,
                    color: COLORS.sand,
                    opacity: 0.6,
                  }}
                >
                  {selectedEvent.startDate + " - " + selectedEvent.endDate}
                </Text>
              </View>
            </View>
          </View>
        </View>
      );
    };
    const getCountryflagUrl = (country) => {
      //get flag url from countries based on country
      for (let i = 0; i < countries.length; i++) {
        if (countries[i].tricode == country) {
          return countries[i].flag;
        }
      }
    };
    const MensPicksContainer = () => {
      let menspicks = [];
      if (globals.userPicks.length)
        menspicks = globals.userPicks.filter(
          (userpick) => userpick.pickGender == "M"
        );
      const getUserPickForABox = (box) => {
        let pick = menspicks.filter((userpick) => userpick.box == box);
        if (pick.length) return pick[0];
        return null;
      };
      const renderItem = ({ item, index }) => {
        let boxpick = getUserPickForABox(index + 1);

        if (boxpick) {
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
                source={{ uri: boxpick.surferDetails.profilePic }}
              />
              <Pressable
                style={{
                  position: "absolute",
                  right: -5,
                  top: -5,
                  borderRadius: "50%",
                  backgroundColor: COLORS.darkred,
                }}
                onPress={() => removeUserPickHandler(boxpick.pickId)}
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
              scrollEnabled={false}
              data={[1, 2, 3, 4, 5, 6]}
              //data={userPicks}
              renderItem={renderItem}
              numColumns={3}
              showsVerticalScrollIndicator={false}
              keyExtractor={(item, index) => index.toString()}
            />
          </View>
        </View>
      );
    };
    const WomensPicksContainer = () => {
      let womenspicks = [];
      if (globals.userPicks.length)
        womenspicks = globals.userPicks.filter(
          (userpick) => userpick.pickGender == "F"
        );
      const getUserPickForABox = (box) => {
        let pick = womenspicks.filter((userpick) => userpick.box == box);
        if (pick.length) return pick[0];
        return null;
      };
      const renderItem = ({ item, index }) => {
        let boxpick = getUserPickForABox(index + 1);

        if (boxpick) {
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
                source={{ uri: boxpick.surferDetails.profilePic }}
              />
              <Pressable
                style={{
                  position: "absolute",
                  right: -5,
                  top: -5,
                  borderRadius: "50%",
                  backgroundColor: COLORS.darkred,
                }}
                onPress={() => removeUserPickHandler(boxpick.pickId)}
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
                  pickgender: "F",
                  leagueId,
                  eventid: selectedEvent.id,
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
        <View style={{ marginTop: 20, marginHorizontal: 15 }}>
          <Text
            style={{
              fontWeight: "500",
              fontSize: 14,
              fontFamily: "Gobold-Bold-Italic",
              color: COLORS.sand,
              textTransform: "uppercase",
              textAlign: "center",
            }}
          >
            Women
          </Text>
          <View style={{ height: 100, width: "100%", alignItems: "center" }}>
            <FlatList
              scrollEnabled={false}
              data={[1, 2, 3]}
              renderItem={renderItem}
              numColumns={3}
              showsVerticalScrollIndicator={false}
              keyExtractor={(item, index) => index.toString()}
            />
          </View>
        </View>
      );
    };
    const ExpandedTournaments = () => {
      const TournamentCard = ({ item }) => {
        return (
          <Pressable
            style={{
              height: 96,
              width: "100%",
              padding: 0,
              borderRadius: 22,
              justifyContent: "center",
            }}
            onPress={() => {
              setSelectedEvent(item);
              updateGlobals({ ...globals, selectedEvent: item });
              setShowExpandedTournaments(false);
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <View style={{ flexDirection: "row" }}>
                <View style={{ position: "relative" }}>
                  <SafeImage
                    style={{ width: 84, height: 50 }}
                    source={{ uri: getCountryflagUrl(item.country) }}
                  />
                </View>
                <View
                  style={{
                    flexDirection: "column",
                    justifyContent: "center",
                    marginLeft: 10,
                  }}
                >
                  <Text
                    style={{
                      color: COLORS.darkblue,
                      fontSize: 14,
                      fontWeight: "600",
                      color: COLORS.sand,
                      fontFamily: "Gobold-Bold-Italic",
                      textTransform: "uppercase",
                    }}
                  >
                    {item.name}
                  </Text>
                  <Text
                    style={{
                      color: "#888CA4",
                      fontSize: 12,
                      fontWeight: "600",
                      marginTop: 5,
                      color: COLORS.sand,
                      opacity: 0.7,
                    }}
                  >
                    {item.location}
                    {item.country}
                  </Text>
                  <Text
                    style={{
                      color: "#888CA4",
                      fontSize: 12,
                      fontWeight: "600",
                      marginTop: 5,
                      color: COLORS.sand,
                      opacity: 0.7,
                    }}
                  >
                    {item.startDate} - {item.endDate}
                  </Text>
                </View>
              </View>
            </View>
          </Pressable>
        );
      };
      return (
        <View
          style={{
            top: -170,
            position: "absolute",
            bottom: 0,
            height: "135%",
            width: "100%",
            borderTopLeftRadius: 40,
            borderTopRightRadius: 40,
            borderTopColor: "#EDEDED",
            borderTopWidth: 1,
            borderLeftWidth: 1,
            borderRightWidth: 1,
            padding: 20,
            backgroundColor: COLORS.darkgreen,
          }}
        >
          <Pressable
            style={{ alignItems: "center", paddingTop: 10 }}
            onPress={() => setShowExpandedTournaments(false)}
          >
            <View
              style={{
                width: 66,
                height: 0,
                borderWidth: 4,
                borderColor: "#E8E8E8",
                borderRadius: 20,
              }}
            />
          </Pressable>
          {!isTopFiveLocked && (<>
            <CustomButton title={"Top five picks"} onPress={() => { setShowTopFive(true); }} />
            <Text style={{ textAlign: 'center', color: COLORS.sand }}>Top five picks is open for modification</Text>
            <View style={{ height: 1, width: '100%', backgroundColor: COLORS.sand, marginVertical: 20 }}></View>
          </>)}
          <Text
            style={{
              fontSize: 20,
              fontWeight: "600",
              marginVertical: 10,
              color: COLORS.sand,
              fontFamily: "Gobold-Bold-Italic",
            }}
          >
            Tournaments
          </Text>
          <FlatList
            data={events}
            style={{ marginBottom: 70 }}
            renderItem={TournamentCard}
            showsVerticalScrollIndicator={false}
            keyExtractor={(item, index) => index.toString()}
          />
          {isTopFiveLocked && <CustomButton style={{ position: 'absolute', bottom: 20, left: 20, backgroundColor: '#5E3A4B' }} title={"Top five picks"} onPress={() => { }} />}
        </View>
      );
    };
    const FooterTournaments = () => {
      const TournamentBox = ({ item }) => {
        return (
          <Pressable
            style={{
              padding: 11,
              flex: 1,
              height: 45,
              width: 40,
              marginRight: 15,
              marginVertical: 15,
              justifyContent: "center",
              alignItems: "center",
              borderWidth: selectedEvent.id == item.id ? 1 : 0,
              borderColor:
                selectedEvent.id == item.id ? COLORS.sand : "transparent",
            }}
            onPress={() => {
              setSelectedEvent(item)
              updateGlobals({ ...globals, selectedEvent: item });
            }
            }
          >
            <SafeImage
              style={{ width: "100%", height: "100%" }}
              source={{ uri: getCountryflagUrl(item.country) }}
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
          </Pressable>
        );
      };
      return (
        <View
          style={{
            position: "absolute",
            bottom: -6,
            width: "100%",
            height: "35%",
            paddingHorizontal: 20,
            backgroundColor: COLORS.darkgreen,
          }}
        >
          <Pressable
            style={{ alignItems: "center", paddingVertical: 10 }}
            onPress={() => setShowExpandedTournaments(true)}
          >
            <View
              style={{
                width: 66,
                height: 0,
                borderWidth: 4,
                borderColor: "#E8E8E8",
                borderRadius: 20,
              }}
            />
          </Pressable>
          <FlatList
            data={events}
            renderItem={TournamentBox}
            numColumns={5}
            showsVerticalScrollIndicator={false}
            keyExtractor={(item, index) => index.toString()}
          />
        </View>
      );
    };

    return (
      <View style={{ height: "90%" }}>
        <View showsVerticalScrollIndicator={false}>
          <ScrollView
            style={{ height: "90%" }}
            showsVerticalScrollIndicator={false}
          >
            <SelectedTournamentCard />
            <MensPicksContainer />
            <WomensPicksContainer />
            <View style={{ height: 150, width: "100%" }} />
          </ScrollView>
        </View>
        {showExpandedTournaments ? (
          <ExpandedTournaments />
        ) : (
          <FooterTournaments />
        )}
      </View>
    );
  };
  const AthletesTab = () => {
    const [selectedValue, setSelectedValue] = useState('');
    const [athletes, setAthletes] = useState([]);
    const [events, setEvents] = useState([]);
    const [tableData, setTableData] = useState([]);

    const tableHead = [
      <Text style={styles.text}>Athlete</Text>,
      <Text style={[styles.text, { marginLeft: 30 }]}>Pick 1</Text>,
      <Text style={[styles.text, { marginLeft: 30 }]}>Pick 2</Text>,
    ];
    const AthleteColumn = ({ item }) => {
      //display a row with circular profile pic and name of athlete
      return (
        <View
          style={{ flexDirection: "row", alignItems: "center", margin: 10 }}
        >
          <SafeImage
            style={{ width: 40, height: 40, borderRadius: '50%' }}
            source={{ uri: item.profilePic ? item.profilePic : 'https://firebasestorage.googleapis.com/v0/b/super-fantasy-surf.appspot.com/o/athletes%2FBMA.png?alt=media&token=0cbbde16-a90d-492e-8bec-70cd577d0c16', cache: 'force-cache' }}
          />
          <Text
            style={{
              fontSize: 14,
              fontWeight: "500",
              marginLeft: 10,
              color: COLORS.sand,
            }}
          >
            {item.tricode}
          </Text>
        </View>
      );
    };
    const EventSelector = () => {
      //display a  dropdown menu with dropdown ionic icons
      return (
        <View>
          <DropDownPicker
            items={[
              { label: 'Option 1', value: 'option1' },
              { label: 'Option 2', value: 'option2' },
              { label: 'Option 3', value: 'option3' },
            ]}
            defaultValue={selectedValue}
            containerStyle={{ height: 40 }}
            style={{ backgroundColor: '#fafafa' }}
            dropDownStyle={{ backgroundColor: '#fafafa' }}
            itemStyle={{ justifyContent: 'flex-start' }}
            onChangeItem={(item) => setSelectedValue(item.value)}
          />
        </View>

      );
    };
    useEffect(() => {
      //set table data 
      if (athletes.length && events.length) {
        setTableData(athletes.map((athlete) => {
          return [<AthleteColumn item={athlete} />, <EventSelector />, <EventSelector />];
        }
        ));
      }
    }, [athletes, events]);

    useEffect(() => {
      //fetch all athletes 
      const fetchAthletes = async () => {
        const athletes = await getAllSurfers();
        setAthletes(athletes);
      }

      //fetch all events
      const fetchEvents = async () => {
        const events = await getEvents("K7RtoXjIqrvZBlVnmZXC");
        setEvents(events);
      }
      fetchAthletes();
      fetchEvents();
    }, []);
    return (
      <View
        style={{
          marginHorizontal: 20,
          marginVertical: 20,
          borderColor: COLORS.sand,
          borderWidth: 1,
          backgroundColor: COLORS.darkgreen,
        }}
      >
        <Table
          borderStyle={{
            borderWidth: 2,
            borderColor: "transparent",
            padddingBottom: 20,
          }}
        >
          <Row data={tableHead} style={styles.head} textStyle={styles.text} />
          <View showsVerticalScrollIndicator={false}>
            <Rows
              data={tableData}
              style={{ borderWidth: 1, borderColor: "transparent" }}
              textStyle={styles.text}
            />
          </View>
        </Table>
      </View>
    );
  };


  const TabContent = () => {
    if (selectedTab == 1) {
      return <JoinedManagersContainer />;
    } else if (selectedTab == 2)
      return !showTopFive ? (
        <DraftPlannerContainer />
      ) : (
        <TopFivePicksContainer />
      );
    else if (selectedTab == 3) return <AthletesTab />;
  };

  if (loading || !selectedEvent.id || !globals.userPicks)
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ color: COLORS.sand }}>Please wait..</Text>
      </View>
    );
  else {
    return (
      <View>
        <Tabs />
        <TabContent />
      </View>
    );
  }

}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    paddingTop: 30,
  },
  head: {
    height: 40,
    backgroundColor: "#000",
  },
  text: {
    margin: 6,
    color: COLORS.sand,
    fontSize: 11,
    textTransform: "uppercase",
    fontFamily: "Gobold-Bold-Italic",
  },
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22,
  },
  modalView: {
    margin: 20,
    borderRadius: 20,
    padding: 35,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});
