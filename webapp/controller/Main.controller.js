sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
  ],
  (Controller, JSONModel, MessageToast, Filter, FilterOperator) => {
    "use strict";

    return Controller.extend("itequipmentmanager.controller.Main", {
      onInit() {
        const oEquipmentModel = new JSONModel();
        oEquipmentModel.loadData("/model/equipment.json");

        this.getView().setModel(oEquipmentModel);
        const oModel = this.getView().getModel();
      },
      onSearchPress() {
        const sSearchText = this.byId("searchInput").getValue();

        this.byId("text1").setText("You changed the text value");
        MessageToast.show("Searching for: " + sSearchText);
        console.log(sSearchText);
      },
      onClearPress() {
        this.byId("searchInput").setValue("");
      },
      onEquipmentPress(oEvent) {
        const oContext = oEvent.getSource().getBindingContext();
        const oEquipment = oContext.getObject();
        const sPath = oContext.getPath();
        const sEquipmentName = oContext.getProperty("name");
        const sSerialNumber = oContext.getProperty("serialNumber");
        const sAssignedTo = oContext.getProperty("assignedTo");
        const messageStrip1 = `Equipment Name: ${sEquipmentName}
                               Serial Number: ${sSerialNumber}
                               Assigned To : ${sAssignedTo}`;
        this.byId("messageStrip").setText(messageStrip1);
        // console.log(sPath);
        // console.log(oContext);
      },
      applyFilters() {
        const oSelectedCategory = this.byId("categorySelect").getSelectedKey();
        const oSelectedStatus = this.byId("statusSelect").getSelectedKey();
        const oBinding = this.byId("equipmentTable").getBinding("items");

        console.log(oSelectedCategory);
        console.log(oSelectedStatus);
        console.log(oBinding);
        const oCategoryFilter = new Filter(
          "category",
          FilterOperator.EQ,
          oSelectedCategory,
        );

        const oStatusFilter = new Filter(
          "status",
          FilterOperator.EQ,
          oSelectedStatus,
        );

        const oNewFilter = new Filter({
          filters: [oCategoryFilter, oStatusFilter],
          and: true,
        });

        if (oSelectedCategory === "all" && oSelectedStatus === "all") {
          oBinding.filter([]);
          return;
        } else if (oSelectedCategory === "all" && oSelectedStatus !== "all") {
          oBinding.filter(oStatusFilter);
          return;
        } else if (oSelectedCategory !== "all" && oSelectedStatus === "all") {
          oBinding.filter(oCategoryFilter);
          return;
        } else if (oSelectedCategory !== "all" && oSelectedStatus !== "all") {
          oBinding.filter(oNewFilter);
          return;
        }
      },
    });
  },
);
