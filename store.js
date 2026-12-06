// Declare variable called store 
let store;

// We try to read a property called store
// from localStorage and parse it from a 
// JSON string into an object
try {
  store = JSON.parse(localStorage.store);
}
// We failed - localStorage does not have a property
// called store or that property doesn't have a value
// that is valid JSON
// so let store become an epmpty object
catch (_error) {
  store = {};
}

// When someone calls save on store (a method/function)
// then update the localStorage property store
// and set it the value of JSON stringifying store
store.save = function () {
  localStorage.store = JSON.stringify(store);
};

// Extra nicety (not necessary):
// Add a function that deletes localStorage.store
// which clears the whole store
store.clear = function () {
  delete localStorage.store;
  // to make this update before reload of page 
  // delete every property directly (except save and clear)
  Object.keys(store)
    .forEach(key => key !== 'save' && key !== 'clear' && delete store[key]);
};

// add to the global window property so we can test store
// directly in the console in the web browser
window.store = store;

export default store;