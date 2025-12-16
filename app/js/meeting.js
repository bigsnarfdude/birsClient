window.addEventListener('DOMContentLoaded', function() {
  initializeMeeting();
});

function initializeMeeting() {
  var testTool = window.testTool;
  var params = testTool.parseQuery();

  // Validate required parameters
  if (!params.mn || !params.signature || !params.sdkKey) {
    showError('Missing required meeting parameters. Please generate a new meeting link.');
    return;
  }

  // Parse meeting configuration from URL
  var meetingConfig = {
    sdkKey: params.sdkKey,
    meetingNumber: params.mn,
    userName: params.name ? testTool.b64DecodeUnicode(params.name) : 'Guest',
    password: params.pwd || '',
    leaveUrl: '/index.html',
    role: parseInt(params.role, 10) || 0,
    userEmail: params.email ? testTool.b64DecodeUnicode(params.email) : '',
    lang: params.lang || 'en-US',
    signature: params.signature,
    china: params.china === '1'
  };

  // Initialize Zoom SDK
  ZoomMtg.preLoadWasm();
  ZoomMtg.prepareWebSDK();

  // Set up event listeners before joining
  setupEventListeners();

  // Start the meeting
  startMeeting(meetingConfig);

  function startMeeting(config) {
    var rootElement = document.getElementById('zmmtg-root');
    if (rootElement) {
      rootElement.style.display = 'block';
    }

    ZoomMtg.init({
      leaveUrl: config.leaveUrl,
      patchJsMedia: true,
      leaveOnPageUnload: true,
      success: function() {
        ZoomMtg.i18n.load(config.lang);
        ZoomMtg.i18n.reload(config.lang);

        ZoomMtg.join({
          meetingNumber: config.meetingNumber,
          userName: config.userName,
          signature: config.signature,
          sdkKey: config.sdkKey,
          userEmail: config.userEmail,
          passWord: config.password,
          success: function(res) {
            console.log('Successfully joined meeting');
          },
          error: function(res) {
            console.error('Failed to join meeting:', res);
            showError('Failed to join meeting: ' + (res.errorMessage || 'Unknown error'));
          }
        });
      },
      error: function(res) {
        console.error('Failed to initialize Zoom SDK:', res);
        showError('Failed to initialize Zoom SDK: ' + (res.errorMessage || 'Unknown error'));
      }
    });
  }

  function setupEventListeners() {
    ZoomMtg.inMeetingServiceListener('onUserJoin', function(data) {
      console.log('User joined:', data);
    });

    ZoomMtg.inMeetingServiceListener('onUserLeave', function(data) {
      console.log('User left:', data);
    });

    ZoomMtg.inMeetingServiceListener('onUserIsInWaitingRoom', function(data) {
      console.log('User in waiting room:', data);
    });

    ZoomMtg.inMeetingServiceListener('onMeetingStatus', function(data) {
      console.log('Meeting status:', data);
      if (data.meetingStatus === 3) {
        // Meeting ended
        window.location.href = '/index.html';
      }
    });
  }

  function showError(message) {
    var rootElement = document.getElementById('zmmtg-root');
    if (rootElement) {
      rootElement.innerHTML = '<div style="padding: 50px; text-align: center;">' +
        '<h2 style="color: #d9534f;">Error</h2>' +
        '<p>' + escapeHtml(message) + '</p>' +
        '<a href="/index.html" class="btn btn-primary">Back to Home</a>' +
        '</div>';
      rootElement.style.display = 'block';
    }
  }

  function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}
