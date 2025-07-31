sap.ui.require(
    [
        'sap/fe/test/JourneyRunner',
        'ns/stationery/test/integration/FirstJourney',
		'ns/stationery/test/integration/pages/StationeryHeaderList',
		'ns/stationery/test/integration/pages/StationeryHeaderObjectPage',
		'ns/stationery/test/integration/pages/StationeryItemObjectPage'
    ],
    function(JourneyRunner, opaJourney, StationeryHeaderList, StationeryHeaderObjectPage, StationeryItemObjectPage) {
        'use strict';
        var JourneyRunner = new JourneyRunner({
            // start index.html in web folder
            launchUrl: sap.ui.require.toUrl('ns/stationery') + '/index.html'
        });

       
        JourneyRunner.run(
            {
                pages: { 
					onTheStationeryHeaderList: StationeryHeaderList,
					onTheStationeryHeaderObjectPage: StationeryHeaderObjectPage,
					onTheStationeryItemObjectPage: StationeryItemObjectPage
                }
            },
            opaJourney.run
        );
    }
);