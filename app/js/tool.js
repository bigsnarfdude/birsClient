var testTool = (function() {
  'use strict';

  function b64EncodeUnicode(str) {
    return btoa(
      encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, function(match, p1) {
        return String.fromCharCode('0x' + p1);
      })
    );
  }

  function b64DecodeUnicode(str) {
    return decodeURIComponent(
      atob(str)
        .split('')
        .map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join('')
    );
  }

  function getMeetingConfig() {
    return {
      mn: parseInt(document.getElementById('meeting_number').value, 10),
      name: b64EncodeUnicode(document.getElementById('display_name').value),
      pwd: document.getElementById('meeting_pwd').value,
      role: parseInt(document.getElementById('meeting_role').value, 10),
      email: b64EncodeUnicode(document.getElementById('meeting_email').value),
      lang: document.getElementById('meeting_lang').value,
      signature: '',
      china: document.getElementById('meeting_china').value
    };
  }

  function getCurrentDomain() {
    var port = window.location.port ? ':' + window.location.port : '';
    return window.location.protocol + '//' + window.location.hostname + port;
  }

  function parseQuery() {
    var queryString = window.location.search;
    var query = {};

    if (!queryString || queryString.length <= 1) {
      return query;
    }

    var pairs = queryString.substring(1).split('&');
    for (var i = 0; i < pairs.length; i++) {
      var pair = pairs[i].split('=');
      if (pair.length === 2) {
        var key = decodeURIComponent(pair[0]);
        var value = decodeURIComponent(pair[1]);
        query[key] = value;
      }
    }
    return query;
  }

  function serialize(obj) {
    var keyOrder = ['name', 'mn', 'email', 'pwd', 'role', 'lang', 'signature', 'china', 'sdkKey'];
    var parts = [];

    // Add ordered keys first
    keyOrder.forEach(function(key) {
      if (obj.hasOwnProperty(key) && obj[key] !== undefined && obj[key] !== '') {
        parts.push(encodeURIComponent(key) + '=' + encodeURIComponent(obj[key]));
      }
    });

    // Add any remaining keys
    Object.keys(obj).forEach(function(key) {
      if (keyOrder.indexOf(key) === -1 && obj[key] !== undefined && obj[key] !== '') {
        parts.push(encodeURIComponent(key) + '=' + encodeURIComponent(obj[key]));
      }
    });

    return parts.join('&');
  }

  function setCookie(name, value, days) {
    var expires = '';
    if (days) {
      var date = new Date();
      date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
      expires = '; expires=' + date.toUTCString();
    }
    document.cookie = name + '=' + encodeURIComponent(value) + expires + '; path=/';
  }

  function getCookie(name) {
    var nameEQ = name + '=';
    var cookies = document.cookie.split(';');
    for (var i = 0; i < cookies.length; i++) {
      var cookie = cookies[i].trim();
      if (cookie.indexOf(nameEQ) === 0) {
        return decodeURIComponent(cookie.substring(nameEQ.length));
      }
    }
    return '';
  }

  function deleteAllCookies() {
    var cookies = document.cookie.split(';');
    for (var i = 0; i < cookies.length; i++) {
      var cookie = cookies[i];
      var eqPos = cookie.indexOf('=');
      var name = eqPos > -1 ? cookie.substring(0, eqPos).trim() : cookie.trim();
      document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    }
  }

  // Public API
  return {
    b64EncodeUnicode: b64EncodeUnicode,
    b64DecodeUnicode: b64DecodeUnicode,
    getMeetingConfig: getMeetingConfig,
    getCurrentDomain: getCurrentDomain,
    parseQuery: parseQuery,
    serialize: serialize,
    setCookie: setCookie,
    getCookie: getCookie,
    deleteAllCookies: deleteAllCookies
  };
})();

window.testTool = testTool;
