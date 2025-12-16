window.addEventListener('DOMContentLoaded', function() {
  initializeApp();
});

function initializeApp() {
  var testTool = window.testTool;

  // Initialize Zoom SDK
  ZoomMtg.preLoadWasm();
  ZoomMtg.prepareWebSDK();

  // Set default form values
  document.getElementById("display_name").value = "";
  document.getElementById("meeting_number").value = "";
  document.getElementById("meeting_pwd").value = "";
  document.getElementById("meeting_lang").value = "en-US";
  document.getElementById("meeting_role").value = 0;

  // Form submission handler
  document.getElementById("meeting_form").addEventListener("submit", function(e) {
    e.preventDefault();

    var submitBtn = e.target.querySelector('button[type="submit"]:not(#clear_all)');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Generating...';
    }

    generateMeetingLink();
  });

  // Clear button handler
  document.getElementById("clear_all").addEventListener("click", function(e) {
    e.preventDefault();
    testTool.deleteAllCookies();
    document.getElementById("display_name").value = "";
    document.getElementById("meeting_number").value = "";
    document.getElementById("meeting_pwd").value = "";
    document.getElementById("meeting_email").value = "";
    document.getElementById("meeting_lang").value = "en-US";
    document.getElementById("meeting_role").value = 0;
    document.getElementById("link").innerHTML = "";
  });

  // Generate meeting link with server-side signature
  function generateMeetingLink() {
    var meetingNumber = document.getElementById("meeting_number").value.trim();
    var role = parseInt(document.getElementById("meeting_role").value, 10) || 0;

    if (!meetingNumber) {
      showError("Please enter a meeting number");
      return;
    }

    // Validate meeting number format
    if (!/^\d+$/.test(meetingNumber)) {
      showError("Meeting number should contain only digits");
      return;
    }

    // Request signature from server
    fetch('/api/signature', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        meetingNumber: meetingNumber,
        role: role
      })
    })
    .then(function(response) {
      if (!response.ok) {
        return response.json().then(function(data) {
          throw new Error(data.error || 'Failed to generate signature');
        });
      }
      return response.json();
    })
    .then(function(data) {
      var meetingConfig = {
        mn: parseInt(meetingNumber, 10),
        name: testTool.b64EncodeUnicode(document.getElementById("display_name").value || "Guest"),
        pwd: document.getElementById("meeting_pwd").value,
        role: role,
        lang: document.getElementById("meeting_lang").value,
        signature: data.signature,
        sdkKey: data.sdkKey,
        china: document.getElementById("meeting_china").value
      };

      var joinUrl = testTool.getCurrentDomain() + "/meeting.html?" + testTool.serialize(meetingConfig);

      document.getElementById("link").innerHTML = '<a href="' + escapeHtml(joinUrl) + '" target="_blank">Join Meeting</a>';
      document.getElementById("meeting_email").value = joinUrl;

      resetSubmitButton();
    })
    .catch(function(error) {
      showError(error.message);
      resetSubmitButton();
    });
  }

  function showError(message) {
    document.getElementById("link").innerHTML = '<span style="color: red;">' + escapeHtml(message) + '</span>';
  }

  function resetSubmitButton() {
    var joinBtn = document.getElementById("join_meeting");
    if (joinBtn) {
      joinBtn.disabled = false;
      joinBtn.textContent = 'Join';
    }
  }

  function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}
