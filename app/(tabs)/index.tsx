import { Camera } from "expo-camera";
import { File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import * as MediaLibrary from "expo-media-library";
import { useState } from "react";
import { Button, Image, StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  const [image, setImage] = useState<string | null>(null);

  const openCamera = async () => {
    const permission = await Camera.requestCameraPermissionsAsync();
    if (!permission.granted) {
      alert("Camera permission is required!");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const openGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      alert("Gallery permission is required!");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  //SAVE IMAGE - expo-file-system (SDK 54 hanya bisa di device tertentu)
  const saveImage = async () => {
    if (!image) {
      alert("No image to save!");
      return;
    }

    try {
      // Buat object berdasarkan URI sumber
      const sourceFile = new File(image);

      // Tentukan tujuan penyimpanan di cache
      const fileName = `photo_${Date.now()}.jpg`;
      const destFile = new File(Paths.cache, fileName);

      // Copy file menggunakan API baru
      await sourceFile.copy(destFile);

      console.log("File copied to:", destFile.uri);

      // Verifikasi file ada
      if (!destFile.exists) {
        alert("Gagal menyimpan file sementara!");
        return;
      }

      // Simpan ke galeri
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        alert("Media library permission is required!");
        return;
      }

      const asset = await MediaLibrary.createAssetAsync(destFile.uri);
      await MediaLibrary.createAlbumAsync("Week9Mobile", asset, false);

      alert("Image saved to gallery!\nPath: " + destFile.uri);
    } catch (error: any) {
      console.error("ERROR:", error);
      alert("Gagal menyimpan: " + error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Steven Lee - 00000105886</Text>

      <View style={styles.button}>
        <Button title="Open Camera" onPress={openCamera} />
      </View>
      <View style={styles.button}>
        <Button title="Open Gallery" onPress={openGallery} />
      </View>
      <View style={styles.button}>
        <Button title="SAVE IMAGE" onPress={saveImage} />
      </View>

      {image && <Image source={{ uri: image }} style={styles.image} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  text: { marginBottom: 10 },
  button: { marginVertical: 5, width: 150 },
  image: { width: 250, height: 200, marginTop: 20 },
});