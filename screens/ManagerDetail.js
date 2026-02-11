import { StyleSheet, Text, View, Image, TouchableOpacity, FlatList } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import COLORS from "../colors";
import Ionicons from "@expo/vector-icons/Ionicons";
import SafeImage from "../components/SafeImage";

export default function ManagerDetail({ navigation, route }) {
  const {manager:{ profilePic, managerName, leagueManagerId, user }} = route.params;
//   let profilePic = "https://www.w3schools.com/howto/img_avatar.png";
//   let managerName = "Julio Vargas";
//   let leagueManagerId = 1;
//   let user = 1;

  const ManagerStats = () => {
    //create a view
    //inside the view create three views
    return (
      <View
        style={{
          margin: 20,
          flexDirection: "row",
          borderColor: COLORS.burgundy,
          borderWidth: 6,
          borderRadius: 10,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            flex: 1,
            flexDirection: "row",
            height: 45,
            backgroundColor: COLORS.darkblue,
            alignItems: "center",
            borderRightWidth: 6,
            borderRightColor: COLORS.burgundy,
            justifyContent: "space-around",
          }}
        >
          <Text
            style={{ color: COLORS.burgundy, fontFamily: "Gobold-Bold-Italic" }}
          >
            Season{"\n"}score
          </Text>
          <Text
            style={{
              color: COLORS.sand,
              fontFamily: "CuteFont-Regular",
              fontSize: 32,
            }}
          >
            7800
          </Text>
        </View>
        <View
          style={{
            flex: 1,
            flexDirection: "row",
            height: 45,
            backgroundColor: COLORS.darkblue,
            alignItems: "center",
            borderRightWidth: 6,
            borderRightColor: COLORS.burgundy,
            justifyContent: "space-around",
          }}
        >
          <Text
            style={{ color: COLORS.burgundy, fontFamily: "Gobold-Bold-Italic" }}
          >
            Overall{"\n"}Rank
          </Text>
          <Text
            style={{
              color: COLORS.sand,
              fontFamily: "CuteFont-Regular",
              fontSize: 32,
            }}
          >
            3/50
          </Text>
        </View>
      </View>
    );
  };
  const ManagerEventStats = () => {
    return (
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-around",
          marginHorizontal: 15,
          marginTop: 10,
        }}
      >
        <View style={{ width: "45%", height: "100%", flexDirection: "row" }}>
          <FlatList
            data={["HAW", 1000, "USA", 400, "BRA", 550]}
            renderItem={({ item }) => (
              <View
                style={{
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "center",
                  padding: 3,
                  borderWidth: 1,
                  borderColor: COLORS.sand,
                  backgroundColor:
                    typeof item === "string" ? "#14282B" : "transparent",
                }}
              >
                <Text
                  style={{
                    color: COLORS.sand,
                    fontFamily:
                      typeof item === "string"
                        ? "Gobold-Bold-Italic"
                        : "CuteFont-Regular",
                    fontSize: typeof item === "string" ? 12 : 16,
                  }}
                >
                  {item}
                </Text>
              </View>
            )}
            keyExtractor={(item) => item.id}
            numColumns={2}
          />
        </View>
        <View style={{ width: "45%", height: "100%" }}>
          <FlatList
            data={["HAW", 1000, "USA", 400, "BRA", 550]}
            renderItem={({ item }) => (
              <View
                style={{
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "center",
                  padding: 3,
                  borderWidth: 1,
                  borderColor: COLORS.sand,
                  backgroundColor:
                    typeof item === "string" ? "#14282B" : "transparent",
                }}
              >
                <Text
                  style={{
                    color: COLORS.sand,
                    fontFamily:
                      typeof item === "string"
                        ? "Gobold-Bold-Italic"
                        : "CuteFont-Regular",
                    fontSize: typeof item === "string" ? 12 : 16,
                  }}
                >
                  {item}
                </Text>
              </View>
            )}
            keyExtractor={(item) => item.id}
            numColumns={2}
          />
        </View>
      </View>
    );
  };
  const ManagerProfilePic = () => (
    <SafeImage
      style={{ width: 100, height: 100, borderRadius: "50%" }}
      source={{ uri: profilePic }}
    />
  );
  const BackButton = () => {
    return (
      <View style={styles.header}>
        <TouchableOpacity
          style={{
            borderRadius: "50%",
            padding: 13,
            borderWidth: 0.2,
            borderColor: "#fff",
          }}
          onPress={navigation.goBack}
        >
          <Ionicons name="arrow-back-outline" size={30} color={COLORS.sand} />
        </TouchableOpacity>
      </View>
    );
  };
  return (
    <SafeAreaView style={{}}>
      <BackButton />
      <View
        style={{
          alignItems: "center",
          marginTop: 50,
          width: "100%",
          borderWidth: 1,
        }}
      >
        <ManagerProfilePic />
      </View>
      <Text
        style={{
          textAlign: "center",
          color: COLORS.sand,
          fontFamily: "Gobold-Bold-Italic",
          fontSize: 23,
          textTransform: "uppercase",
          marginTop: 20,
        }}
      >
        {managerName}
      </Text>
      <ManagerStats />
      <ManagerEventStats />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 20,
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    justifyContent: "space-between",
  },
});
