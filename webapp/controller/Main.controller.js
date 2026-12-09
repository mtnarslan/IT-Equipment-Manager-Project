sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter",
    "sap/m/MessageBox",
  ],
  (
    Controller,
    JSONModel,
    MessageToast,
    Filter,
    FilterOperator,
    Sorter,
    MessageBox,
  ) => {
    "use strict";

    return Controller.extend("itequipmentmanager.controller.Main", {
      _pEquipmentDialog: undefined,

      onInit() {
        const oEquipmentModel = new JSONModel();
        oEquipmentModel.loadData("/model/equipment.json");

        this.getView().setModel(oEquipmentModel);

        const oEditorModel = new JSONModel({
          editingId: null,
          dialogTitle: "New equipment",
          draft: {
            name: "",
            category: "Laptop",
            brand: "",
            serialNumber: "",
            assignedTo: "",
            location: "",
            status: "In Use",
            purchasePrice: 0,
            purchaseDate: "",
            notes: "",
          },
        });
        this.getView().setModel(oEditorModel, "editor");
      },
      onNewEquipment() {
        this.getView()
          .getModel("editor")
          .setData({
            editingId: null,
            dialogTitle: "New equipment",
            draft: {
              name: "",
              category: "Laptop",
              brand: "",
              serialNumber: "",
              assignedTo: "",
              location: "",
              status: "In Use",
              purchasePrice: 0,
              purchaseDate: "",
              notes: "",
            },
          });
        this._onOpenDialog();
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
      onApplyFilters() {
        const oSelectedCategory = this.byId("categorySelect").getSelectedKey();
        const oSelectedStatus = this.byId("statusSelect").getSelectedKey();
        const oBinding = this.byId("equipmentTable").getBinding("items");

        // console.log(oSelectedCategory);
        // console.log(oSelectedStatus);
        // console.log(oBinding);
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
      onApplySorter(oEvent) {
        const oSortKey = oEvent.getSource().getSelectedKey();
        const oBinding = this.byId("equipmentTable").getBinding("items");

        if (oSortKey === "original") {
          oBinding.sort(new Sorter("id", false));
        } else if (oSortKey === "AZ") {
          oBinding.sort(new Sorter("name", false));
        } else if (oSortKey === "ZA") {
          oBinding.sort(new Sorter("name", true));
        } else if (oSortKey === "priceAsc") {
          oBinding.sort(new Sorter("purchasePrice", false));
        } else if (oSortKey === "priceDesc") {
          oBinding.sort(new Sorter("purchasePrice", true));
        }
      },

      async _onOpenDialog() {
        if (!this._pEquipmentDialog) {
          this._pEquipmentDialog = this.loadFragment({
            name: "itequipmentmanager.fragment.CreateEquipment",
          });
        }
        const oDialog = await this._pEquipmentDialog;

        oDialog.open();
      },

      onCancelEquipment() {
        this.byId("dialogEquipment").close();
        this._resetEditor();
      },

      onDeleteEquipment(oEvent) {
        const oEquipment = oEvent.getSource().getBindingContext().getObject();

        const oEquipmentModel = this.getView().getModel();
        const aEquipment = oEquipmentModel.getProperty("/equipment");
        const deleteId = oEquipment.id;

        MessageBox.confirm(
          `Are you sure you want to delete ${oEquipment.name} ?`,
          {
            onClose(sAction) {
              if (sAction !== "OK") {
                return;
              }
              const aFilteredEquipment = aEquipment.filter((value) => {
                return value.id !== deleteId;
              });

              oEquipmentModel.setProperty("/equipment", aFilteredEquipment);
              MessageToast.show("Equipment deleted");
            },
          },
        );

        console.log(deleteId);
      },

      onSaveEquipment() {
        const oEditorModel = this.getView().getModel("editor");
        const oEquipmentModel = this.getView().getModel();
        const oDraft = oEditorModel.getProperty("/draft");

        if (!oDraft.name.trim()) {
          MessageBox.error("Please enter an equipment name.");
          return;
        }
        if (!oDraft.serialNumber.trim()) {
          MessageBox.error("Please enter a serial number.");
          return;
        }
        if (!oDraft.category) {
          MessageBox.error("Please select a category.");
          return;
        }
        if (!oDraft.status) {
          MessageBox.error("Please select a status.");
          return;
        }
        if (!oDraft.purchaseDate) {
          MessageBox.error("Please select a purchase date.");
          return;
        }

        const oEquipment = {
          id: oEditorModel.getProperty("/editingId"),
          name: oDraft.name.trim(),
          category: oDraft.category,
          brand: oDraft.brand.trim(),
          serialNumber: oDraft.serialNumber.trim(),
          assignedTo: oDraft.assignedTo.trim(),
          location: oDraft.location.trim(),
          status: oDraft.status,
          purchasePrice: Number(oDraft.purchasePrice) || 0,
          purchaseDate: oDraft.purchaseDate,
          notes: oDraft.notes.trim(),
        };

        const aEquipment = oEquipmentModel.getProperty("/equipment");

        if (oEquipment.id === null) {
          const iNextId = oEquipmentModel.getProperty("/nextId");
          oEquipment.id = iNextId;
          oEquipmentModel.setProperty("/equipment", [...aEquipment, oEquipment]);
          oEquipmentModel.setProperty("/nextId", iNextId + 1);
          MessageToast.show("Equipment created");
        } else {
          const iIndex = aEquipment.findIndex(
            (oItem) => oItem.id === oEquipment.id,
          );
          if (iIndex === -1) {
            MessageBox.error("The equipment record could not be found.");
            return;
          }
          oEquipmentModel.setProperty(
            `/equipment/${iIndex}`,
            oEquipment,
          );
          MessageToast.show("Equipment updated");
        }

        this.byId("dialogEquipment").close();
        this._resetEditor();
      },

      onEditEquipment(oEvent) {
        const oEquipment = oEvent.getSource().getBindingContext().getObject();

        this.getView()
          .getModel("editor")
          .setData({
            editingId: oEquipment.id,
            dialogTitle: "Edit equipment",
            draft: {
              name: oEquipment.name,
              category: oEquipment.category,
              brand: oEquipment.brand,
              serialNumber: oEquipment.serialNumber,
              assignedTo: oEquipment.assignedTo,
              location: oEquipment.location,
              status: oEquipment.status,
              purchasePrice: oEquipment.purchasePrice,
              purchaseDate: oEquipment.purchaseDate,
              notes: oEquipment.notes,
            },
          });
        this._onOpenDialog();
      },

      _resetEditor() {
        this.getView()
          .getModel("editor")
          .setData({
            editingId: null,
            dialogTitle: "New equipment",
            draft: {
              name: "",
              category: "Laptop",
              brand: "",
              serialNumber: "",
              assignedTo: "",
              location: "",
              status: "In Use",
              purchasePrice: 0,
              purchaseDate: "",
              notes: "",
            },
          });
      },
    });
  },
);
