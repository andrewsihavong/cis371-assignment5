import { defineStore } from "pinia";
import type {
  BaseBeverageType,
  CreamerType,
  SyrupType,
  BeverageType,
} from "../types/beverage";
import tempretures from "../data/tempretures.json";
import db from "../firebase.ts";
import type { User } from "firebase/auth";
import {
  collection,
  getDocs,
  setDoc,
  doc,
  query,
  where,
  onSnapshot,
} from "firebase/firestore";

let unsubscribe: (() => void) | null = null;

export const useBeverageStore = defineStore("BeverageStore", {
  state: () => ({
    temps: tempretures,
    currentTemp: tempretures[0],
    bases: [] as BaseBeverageType[],
    currentBase: null as BaseBeverageType | null,
    syrups: [] as SyrupType[],
    currentSyrup: null as SyrupType | null,
    creamers: [] as CreamerType[],
    currentCreamer: null as CreamerType | null,
    beverages: [] as BeverageType[],
    currentBeverage: null as BeverageType | null,
    currentName: "",
    user: null as User | null,
    loadMessage: "",
  }),

  actions: {
    async init() {
      const basesSnapshot = await getDocs(collection(db, "bases"));
      this.bases = [];
      basesSnapshot.forEach((doc) => {
        this.bases.push(doc.data() as BaseBeverageType);
      });

      const creamersSnapshot = await getDocs(collection(db, "creamers"));
      this.creamers = [];
      creamersSnapshot.forEach((doc) => {
        this.creamers.push(doc.data() as CreamerType);
      });

      const syrupsSnapshot = await getDocs(collection(db, "syrups"));
      this.syrups = [];
      syrupsSnapshot.forEach((doc) => {
        this.syrups.push(doc.data() as SyrupType);
      });

      this.currentBase = this.bases[0] || null;
      this.currentCreamer = this.creamers[0] || null;
      this.currentSyrup = this.syrups[0] || null;
    },

    setUser(user: User | null) {
      if (unsubscribe) {
        unsubscribe();
        unsubscribe = null;
      }

      this.user = user;
      this.beverages = [];
      this.currentBeverage = null;
      this.currentName = "";
      this.currentTemp = this.temps[0];
      this.currentBase = this.bases[0] || null;
      this.currentCreamer = this.creamers[0] || null;
      this.currentSyrup = this.syrups[0] || null;

      if (user) {
        const beverageQuery = query(
          collection(db, "beverages"),
          where("userId", "==", user.uid),
        );

        unsubscribe = onSnapshot(
          beverageQuery,
          (snapshot) => {
            if (this.user?.uid !== user.uid) {
              return;
            }

            const selectedId = this.currentBeverage?.id;

            this.beverages = [];

            snapshot.forEach((doc) => {
              this.beverages.push(doc.data() as BeverageType);
            });

            const selected = this.beverages.find(
              (beverage) => beverage.id === selectedId,
            );

            if (selected) {
              this.currentBeverage = selected;
            } else if (this.beverages.length > 0) {
              this.currentBeverage = this.beverages[0];
              this.showBeverage();
            } else {
              this.currentBeverage = null;
            }
          },
          (error) => {
            this.loadMessage = error.message;
          },
        );
      }
    },

    async makeBeverage() {
      if (!this.user) {
        return "No user logged in, please sign in first.";
      }

      if (
        !this.currentName.trim() ||
        !this.currentTemp ||
        !this.currentBase ||
        !this.currentCreamer ||
        !this.currentSyrup
      ) {
        return "Please complete all beverage options and the name before making a beverage.";
      }

      const beverageDoc = doc(collection(db, "beverages"));

      const beverage: BeverageType = {
        id: beverageDoc.id,
        name: this.currentName.trim(),
        temp: this.currentTemp,
        base: this.currentBase,
        syrup: this.currentSyrup,
        creamer: this.currentCreamer,
        userId: this.user.uid,
      };

      try {
        await setDoc(beverageDoc, beverage);

        if (this.user?.uid === beverage.userId) {
          this.currentBeverage = beverage;

          const exists = this.beverages.find((item) => item.id === beverage.id);

          if (!exists) {
            this.beverages.push(beverage);
          }

          this.showBeverage();
        }

        return "Beverage " + beverage.name + " made successfully!";
      } catch (error) {
        console.log(error);
        return "Unable to make beverage.";
      }
    },

    showBeverage() {
      if (this.currentBeverage) {
        this.currentName = this.currentBeverage.name;
        this.currentTemp = this.currentBeverage.temp;
        this.currentBase = this.currentBeverage.base;
        this.currentSyrup = this.currentBeverage.syrup;
        this.currentCreamer = this.currentBeverage.creamer;
      }
    },
  },
});
