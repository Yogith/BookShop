sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/core/Fragment",
    "sap/ui/model/json/JSONModel"
], (Controller, MessageToast, Fragment, JSONModel) => {
    "use strict";

    return Controller.extend("bookshop.controller.Bookshop", {
        onInit() {
            var oModel = this.getOwnerComponent().getModel();
            this.getView().setModel(oModel);

            var oLocalModel = new JSONModel({
                newBook: {
                    title: "",
                    author: "",
                    stock: 1
                }
            });
            this.getView().setModel(oLocalModel, "local");
        },

        onAddBookPress: function () {
            var oView = this.getView();

            if (!this.byId("bookDialog")) {
                Fragment.load({
                    id: oView.getId(),
                    name: "bookshop.view.bookdialog",
                    controller: this
                }).then(oDialog => {
                    oView.addDependent(oDialog);
                    oDialog.open();
                });
            } else {
                this.byId("bookDialog").open();
            }
        },

        onSaveBook: function () {
            var oLocalData = this.getView().getModel("local").getProperty("/newBook");
            var oModel = this.getView().getModel();
            const oListBinding = oModel.bindList("/Books");
            const oContext = oListBinding.create(oLocalData);
            oContext.created()
                .then(() => {
                    MessageToast.show("Product created successfully!");
                })
                .catch((oError) => {
                    MessageBox.error("Creation failed: " + oError.message);
                });


            that.getView().getModel().refresh();


            this.byId("bookDialog").close();
        },

        onCancelBook: function () {
            this.byId("bookDialog").close();
        },
        onUpdateStock: function (oEvent) {
            var oView = this.getView();
            var oContext = oEvent.getSource().getBindingContext();
            var oBookData = oContext.getObject();
            this.getView().getModel("local").setProperty("/editBook", Object.assign({}, oBookData));

            if (!this.byId("updateBookDialog")) {
                Fragment.load({
                    id: oView.getId(),
                    name: "bookshop.view.Updatebook",
                    controller: this
                }).then(oDialog => {
                    oView.addDependent(oDialog);
                    oDialog.open();
                });
            } else {
                this.byId("updateBookDialog").open();
            }
        },
        onUpdateBookSave: function () {
            var oLocalData = this.getView().getModel("local").getProperty("/editBook");
            var that = this;

            $.ajax({
                url: "/odata/v4/book-shop/Books(" + oLocalData.ID + ")",
                method: "PATCH",
                contentType: "application/json",
                data: JSON.stringify({
                    stock: parseInt(oLocalData.stock, 10)
                }),
                success: function () {
                    sap.m.MessageToast.show("Book updated successfully");


                    that.getView().getModel().refresh();
                    that.byId("updateBookDialog").close();
                },
                error: function (err) {
                    sap.m.MessageToast.show("Error while updating book");
                    console.error("Update failed:", err);
                }
            });
        },
        onUpdateBookCancel: function () {
            this.byId("updateBookDialog").close();
        }


    });
});
