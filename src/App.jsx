import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Flex, useToast } from '@chakra-ui/react';
import Navbar from './components/Navbar';
import Itineraries from './pages/Itineraries';
import Map from './pages/Map';
import About from './pages/About';
import ErrorPage from './pages/ErrorPage';
import {
  listItineraries,
  createActivity,
  removeItinerary,
  listActivities,
  removeActivity,
} from './api';

function App() {
  // STATE VARIABLES:
  // Define state variables to store Locations and Activities.
  const [geoJson, setGeoJson] = useState(null);
  const [activity, setActivity] = useState(null);

  // Define variable to use Chakra UI confirmation toast when deleting locations (https://chakra-ui.com/docs/components/toast)
  const toast = useToast();

  // Show an error toast (one at a time, so repeated failures do not stack up).
  function showError(title, description) {
    if (!toast.isActive(title)) {
      toast({ id: title, title, description, status: 'error', duration: 5000, isClosable: true });
    }
  }

  // ASYNC FUNCTIONS:
  // 1. Define async function to GET location data from data source.
  async function getGeoJson() {
    try {
      const jsonData = await listItineraries();

      // Transform data into GeoJSON format
      const features = jsonData.map(item => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [item.longitude, item.latitude],
        },
        properties: {
          id: item.id,
          name: item.name,
          address: item.address,
        },
      }));
      // Create a GeoJSON FeatureCollection
      const featureCollection = {
        type: 'FeatureCollection',
        features: features,
      };
      // Set the created GeoJSON to the state variable geoJson
      setGeoJson(featureCollection);
    } catch (error) {
      console.error('There was a problem fetching the location data:', error);
      showError('Could not load locations', 'Check your connection, or the backend address if you set VITE_API_URL.');
    }
  }

  // 2. Define async function to GET activity data from data source
  async function getActivity() {
    try {
      const activityData = await listActivities();
      // Set the activity data to state
      setActivity(activityData);
    } catch (error) {
      console.error('There was a problem fetching the activity data:', error);
      showError('Could not load activities', 'Check your connection, or the backend address if you set VITE_API_URL.');
    }
  }

  // 3. Define async function to POST new activity data to the data source
  async function postActivity(locationId, selectedActivity) {
    try {
      await createActivity({ itineraryId: locationId, title: selectedActivity });
      // After updating, get updated activity data from the data source
      getActivity();
    } catch (error) {
      console.error('There was a problem adding the activity:', error);
      showError('Could not add the activity');
    }
  }

  // 4. Define async function to DELETE activity data from the data source.
  async function deleteActivity(activityId) {
    try {
      await removeActivity(activityId);

      // After deletion, get updated activity data from the data source.
      getActivity();
    } catch (error) {
      console.error('There was a problem deleting the activity:', error);
      showError('Could not delete the activity');
    }
  }

  // 5. Define async function to DELETE location data from the data source.
  // First define a function that returns an array with the ids of all the activities associated with a specific location.
  const getLocationActivities = locationId => {
    const activities = (activity ?? []).filter(act => act.itineraryId === locationId);
    const activitiesId = [];
    for (const item of activities) {
      activitiesId.push(item.id);
    }
    return activitiesId;
  };

  async function deleteLocation(locationId) {
    try {
      await removeItinerary(locationId);

      // Delete all the activities associated with that location and wait for them to finish.
      await Promise.all(getLocationActivities(locationId).map(id => removeActivity(id)));
      getActivity();

      //Display a Chakra UI confirmation toast (https://chakra-ui.com/docs/components/toast)
      toast({
        title: 'Location deleted',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });

      // After deletion, get updated location data from the data source.
      getGeoJson();
    } catch (error) {
      console.error('There was a problem deleting the location:', error);
      showError('Could not delete the location');
    }
  }

  // USE EFFECT
  // We set this effect, so the data source will run only once, after the initial render.
  useEffect(() => {
    getGeoJson();
    getActivity();
  }, []);

  return (
    <>
      <Navbar />
      <Routes>
        <Route
          path="/"
          element={
            <Flex h="100vh" direction={{ base: 'column-reverse', md: 'row' }}>
              <Itineraries
                geoJson={geoJson}
                activity={activity}
                postActivity={postActivity}
                deleteActivity={deleteActivity}
                deleteLocation={deleteLocation}
              />
              <Map
                geoJson={geoJson}
                getGeoJson={getGeoJson}
                getActivity={getActivity}
              />
            </Flex>
          }
        />
        <Route path="/about" element={<About showBack />} />
        <Route path="*" element={<ErrorPage />} />
      </Routes>
    </>
  );
}

export default App;
