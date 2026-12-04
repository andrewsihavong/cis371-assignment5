<template>
  <div class="container">
    <h1>Brew Portal in the Cloud</h1>

    <div class="login">
      <div v-if="beverageStore.user">
        <p>
          Welcome,
          {{ beverageStore.user.displayName || beverageStore.user.email }}
        </p>

        <button @click="logout">Sign out</button>
      </div>

      <button v-else @click="withGoogle">Sign in with Google</button>

      <p>{{ message }}</p>
      <p>{{ beverageStore.loadMessage }}</p>
    </div>

    <div class="dashboard">
      <div class="options">
        <h2>Make a Beverage</h2>

        <p>Temperature</p>
        <label v-for="temp in beverageStore.temps" :key="temp">
          <input
            type="radio"
            :value="temp"
            v-model="beverageStore.currentTemp"
          />
          {{ temp }}
        </label>

        <p>Base</p>
        <select v-model="beverageStore.currentBase">
          <option
            v-for="base in beverageStore.bases"
            :key="base.id"
            :value="base"
          >
            {{ base.name }}
          </option>
        </select>

        <p>Syrup</p>
        <select v-model="beverageStore.currentSyrup">
          <option
            v-for="syrup in beverageStore.syrups"
            :key="syrup.id"
            :value="syrup"
          >
            {{ syrup.name }}
          </option>
        </select>

        <p>Creamer</p>
        <select v-model="beverageStore.currentCreamer">
          <option
            v-for="creamer in beverageStore.creamers"
            :key="creamer.id"
            :value="creamer"
          >
            {{ creamer.name }}
          </option>
        </select>

        <p>Beverage Name</p>
        <input
          type="text"
          v-model="beverageStore.currentName"
          placeholder="Enter beverage name"
        />

        <div>
          <button
            class="make-button"
            :disabled="!beverageStore.user"
            @click="makeBeverage"
          >
            Make Beverage
          </button>
        </div>
      </div>

      <div class="preview">
        <h2>Beverage Preview</h2>

        <Beverage :isIced="beverageStore.currentTemp === 'Cold'" />

        <p>{{ beverageStore.currentName }}</p>
      </div>

      <div
        class="saved"
        v-if="beverageStore.user && beverageStore.beverages.length > 0"
      >
        <h2>Saved Beverages</h2>

        <div v-for="beverage in beverageStore.beverages" :key="beverage.id">
          <label>
            <input
              type="radio"
              :value="beverage"
              v-model="beverageStore.currentBeverage"
              @change="beverageStore.showBeverage()"
            />
            {{ beverage.name }}
          </label>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from "vue";
import Beverage from "./components/Beverage.vue";
import { useBeverageStore } from "./stores/beverageStore";
import { auth } from "./firebase";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

const beverageStore = useBeverageStore();
const message = ref("");

function withGoogle() {
  const provider = new GoogleAuthProvider();

  signInWithPopup(auth, provider)
    .then(() => {
      message.value = "Signed in successfully!";
    })
    .catch((error) => {
      message.value = error.message;
    });
}

function logout() {
  signOut(auth)
    .then(() => {
      message.value = "Signed out successfully.";
    })
    .catch((error) => {
      message.value = error.message;
    });
}

async function makeBeverage() {
  message.value = await beverageStore.makeBeverage();
}

const unsubscribe = onAuthStateChanged(auth, (user) => {
  beverageStore.setUser(user);
});

onUnmounted(unsubscribe);
</script>

<style scoped>
.container {
  font-family: Arial, sans-serif;
  max-width: 1000px;
  margin: auto;
  padding: 20px;
}

h1 {
  text-align: center;
}

.login {
  text-align: center;
  margin-bottom: 30px;
}

.dashboard {
  display: flex;
  justify-content: space-around;
  flex-wrap: wrap;
  gap: 30px;
}

.options,
.preview,
.saved {
  min-width: 220px;
}

.options p {
  margin-bottom: 5px;
}

select,
input[type="text"] {
  width: 200px;
  padding: 8px;
}

label {
  margin-right: 10px;
}

button {
  padding: 8px 15px;
  cursor: pointer;
}

.make-button {
  margin-top: 20px;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.preview {
  text-align: center;
}

.preview h2 {
  margin-bottom: 80px;
}

.saved div {
  margin-bottom: 10px;
}
</style>
