sap.ui.require(
    [
        'sap/fe/test/JourneyRunner',
        'ns/project1/test/integration/FirstJourney',
		'ns/project1/test/integration/pages/DocumentHeaderList',
		'ns/project1/test/integration/pages/DocumentHeaderObjectPage',
		'ns/project1/test/integration/pages/DocumentItemObjectPage'
    ],
    function(JourneyRunner, opaJourney, DocumentHeaderList, DocumentHeaderObjectPage, DocumentItemObjectPage) {
        'use strict';
        var JourneyRunner = new JourneyRunner({
            // start index.html in web folder
            launchUrl: sap.ui.require.toUrl('ns/project1') + '/index.html'
        });

       
        JourneyRunner.run(
            {
                pages: { 
					onTheDocumentHeaderList: DocumentHeaderList,
					onTheDocumentHeaderObjectPage: DocumentHeaderObjectPage,
					onTheDocumentItemObjectPage: DocumentItemObjectPage
                }
            },
            opaJourney.run
        );
    }
);