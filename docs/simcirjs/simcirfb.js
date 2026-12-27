
$(function() {

  // Settings of the firebase project.
  // Copy apiKey and authDomain from "Project settings" in the firebase console.
  var firebaseConfig = {
    apiKey: "AIzaSyAHPi6SXtxZ5bDweoQBHagzQWTc1FCwbLE",
    authDomain: "fiery-inferno-4495.firebaseapp.com",
    databaseURL: "https://fiery-inferno-4495.firebaseio.com",
    projectId: "fiery-inferno-4495",
    storageBucket: "fiery-inferno-4495.firebasestorage.app",
    messagingSenderId: "998727150543",
    appId: "1:998727150543:web:7f3e83ba56cf9bb45640ba"
  };

  var $s = simcir;

  var $simcir = $('#simcir-fb');
  var lastData = '';

  var getCircuitData = function() {
    return $s.controller(
        $simcir.find('.simcir-workspace') ).text();
  };

  var setup = function(data) {
    $s.setupSimcir($simcir, 
      $.extend(data || {}, {width: 800, height: 400}) );
    lastData = getCircuitData();
  };

  var showMessage = function(message) {
    $('#simcir-fb-message').text(message);
  };

  // Resolved with the root reference after signing in anonymously.
  var connected = new Promise(function(resolve) {
    firebase.initializeApp(firebaseConfig);
    resolve(firebase.auth().signInAnonymously().then(function() {
      return firebase.database().ref();
    }) );
  });
  connected.catch(function(error) {
    console.error(error);
    showMessage('Failed to connect to the storage.');
  });

  var id = location.hash.substring(1);
  if (id.match(/^[^.#$\[\]\/]+$/) ) {
    connected.then(function(dataRef) {
      return dataRef.child(id).once('value');
    }).then(function(snapshot) {
      if (snapshot.exists() ) {
        setup(snapshot.val().circuit);
      } else {
        setup();
        showMessage('Circuit not found.');
      }
    }).catch(function(error) {
      console.error(error);
      setup();
      showMessage('Failed to load the circuit.');
    });
  } else {
    setup();
  }

  $('#simcir-fb-post-circuit').click(function (event) {
    var newData = getCircuitData();
    if (!lastData || lastData == newData) {
      return;
    }
    var prevData = lastData;
    lastData = newData;
    if (newData.length >= 4096) {
      $('#simcir-fb-message').text('Too large circuit.');
      return;
    }
    var circuit = {};
    $.each(JSON.parse(newData), function(k, v) {
      if (k == 'devices' || k == 'connectors') {
        circuit[k] = v;
      }
    });
    if (circuit.devices.length == 0) {
      $('#simcir-fb-message').text('Empty circuit.');
      return;
    }
    $('#simcir-fb-message').text('');
    connected.then(function(dataRef) {
      var ref = dataRef.push();
      return ref.set({
        timestamp: firebase.database.ServerValue.TIMESTAMP,
        circuit: circuit
      }).then(function() {
        location.href = '#' + ref.key;
        showMessage('Your circuit was successfully saved.' +
            ' Please remember a url in the address bar.');
      });
    }).catch(function(error) {
      console.error(error);
      lastData = prevData; // allow to retry
      showMessage('Failed to save the circuit.');
    });
  });

});
